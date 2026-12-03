package io.github.anhxtanh91.meo;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Locale;

// Vỏ Android cho web app "Mèo học tiếng Nhật": mở trang GitHub Pages trong WebView,
// và cho trang dùng giọng đọc + nhận diện giọng nói của Android qua cầu nối MeoAndroid.
public class MainActivity extends Activity {
  static final String HOME = "https://anhxtanh91.github.io/Meo-hoc-tieng-Nhat/";

  WebView web;
  TextToSpeech tts;
  boolean ttsReady = false;
  SpeechRecognizer rec;
  boolean pendingListen = false;

  @Override
  protected void onCreate(Bundle saved) {
    super.onCreate(saved);
    web = new WebView(this);
    web.setBackgroundColor(0xFFFDF6E3);
    setContentView(web);

    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setUserAgentString(s.getUserAgentString() + " MeoApp/1");

    web.addJavascriptInterface(new Bridge(), "MeoAndroid");
    web.setWebChromeClient(new WebChromeClient());
    web.setWebViewClient(new WebViewClient() {
      @Override
      public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
        Uri u = req.getUrl();
        String host = u.getHost() == null ? "" : u.getHost();
        if (host.equals("anhxtanh91.github.io") || host.endsWith(".supabase.co")) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
        return true;
      }
    });

    tts = new TextToSpeech(this, status -> {
      if (status != TextToSpeech.SUCCESS) return;
      tts.setLanguage(Locale.JAPAN);
      tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
        @Override public void onStart(String id) { }
        @Override public void onDone(String id) { js("window.__meoSpeakDone&&window.__meoSpeakDone()"); }
        @Override public void onError(String id) { js("window.__meoSpeakDone&&window.__meoSpeakDone()"); }
      });
      ttsReady = true;
    });

    if (saved != null) web.restoreState(saved);
    else web.loadUrl(HOME);
  }

  @Override
  protected void onSaveInstanceState(Bundle out) {
    super.onSaveInstanceState(out);
    web.saveState(out);
  }

  @Override
  public void onBackPressed() {
    if (web.canGoBack()) web.goBack();
    else super.onBackPressed();
  }

  @Override
  protected void onDestroy() {
    if (tts != null) tts.shutdown();
    if (rec != null) rec.destroy();
    web.destroy();
    super.onDestroy();
  }

  void js(final String code) {
    runOnUiThread(() -> web.evaluateJavascript(code, null));
  }

  void sendHeard(String text) {
    js("window.__meoListenResult&&window.__meoListenResult(" + JSONObject.quote(text == null ? "" : text) + ")");
  }

  static final int REQ_SPEECH = 7;

  // Cách chính: mở khung nghe giọng của Google (tự xin quyền micro, hỗ trợ tiếng Nhật tốt nhất).
  // Máy không có khung này thì dùng SpeechRecognizer chạy ngầm.
  void startListen() {
    Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "ja-JP");
    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "ja-JP");
    i.putExtra(RecognizerIntent.EXTRA_ONLY_RETURN_LANGUAGE_PREFERENCE, true);
    i.putExtra(RecognizerIntent.EXTRA_PROMPT, "Đọc to câu tiếng Nhật");
    i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
    try { startActivityForResult(i, REQ_SPEECH); }
    catch (Exception e) { startListenQuiet(); }
  }

  @Override
  protected void onActivityResult(int code, int result, Intent data) {
    super.onActivityResult(code, result, data);
    if (code != REQ_SPEECH) return;
    if (result == RESULT_OK && data != null) {
      ArrayList<String> list = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
      sendHeard(list != null && !list.isEmpty() ? list.get(0) : "");
    } else sendHeard("");
  }

  void startListenQuiet() {
    if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
      pendingListen = true;
      requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, 1);
      return;
    }
    if (!SpeechRecognizer.isRecognitionAvailable(this)) { sendHeard(""); return; }
    if (rec == null) {
      rec = SpeechRecognizer.createSpeechRecognizer(this);
      rec.setRecognitionListener(new RecognitionListener() {
        @Override public void onResults(Bundle b) {
          ArrayList<String> list = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
          sendHeard(list != null && !list.isEmpty() ? list.get(0) : "");
        }
        @Override public void onError(int error) { sendHeard("__err:" + error); }
        @Override public void onReadyForSpeech(Bundle p) { }
        @Override public void onBeginningOfSpeech() { }
        @Override public void onRmsChanged(float v) { }
        @Override public void onBufferReceived(byte[] b) { }
        @Override public void onEndOfSpeech() { }
        @Override public void onPartialResults(Bundle b) { }
        @Override public void onEvent(int t, Bundle b) { }
      });
    }
    Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "ja-JP");
    i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
    rec.cancel();
    rec.startListening(i);
  }

  @Override
  public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
    super.onRequestPermissionsResult(code, perms, res);
    if (!pendingListen) return;
    pendingListen = false;
    if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) startListenQuiet();
    else sendHeard("");
  }

  // Các hàm trang web gọi được qua window.MeoAndroid
  class Bridge {
    @JavascriptInterface
    public boolean hasTts() {
      return ttsReady && tts.isLanguageAvailable(Locale.JAPAN) >= TextToSpeech.LANG_AVAILABLE;
    }

    @JavascriptInterface
    public void speak(String text, float rate, float pitch) {
      if (!ttsReady) { js("window.__meoSpeakDone&&window.__meoSpeakDone()"); return; }
      tts.setSpeechRate(rate);
      tts.setPitch(pitch);
      tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "u" + System.nanoTime());
    }

    @JavascriptInterface
    public void stop() { if (ttsReady) tts.stop(); }

    @JavascriptInterface
    public boolean canListen() {
      return SpeechRecognizer.isRecognitionAvailable(MainActivity.this)
        || !getPackageManager().queryIntentActivities(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH), 0).isEmpty();
    }

    @JavascriptInterface
    public int version() { return 2; }

    @JavascriptInterface
    public void listen() { runOnUiThread(MainActivity.this::startListen); }
  }
}
