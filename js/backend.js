// Kết nối Supabase: tài khoản, đồng bộ tiến độ, bảng xếp hạng gia đình.
// Nếu chưa điền config.js, app chạy ở chế độ học thử (chỉ lưu trên máy).
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import * as store from './store.js';

const SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/+esm';
let sb = null;
let user = null;
let pushTimer = null;

export const configured = () => !!(SUPABASE_URL && SUPABASE_ANON_KEY);
export const currentUser = () => user;
// Chủ nhà (người tạo nhà) được mở sẵn mọi mèo
let owner = false;
export const isOwner = () => !!user && owner;

const client = async () => {
  if (sb) return sb;
  const { createClient } = await import(SDK);
  sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true } });
  return sb;
};

export const init = async () => {
  if (!configured()) return null;
  try {
    const c = await client();
    // Lần trước bỏ chọn "Nhớ tài khoản": mở lại app thì đăng xuất
    let forget = false, tab = false;
    try { forget = localStorage.getItem('meo-forget') === '1'; tab = sessionStorage.getItem('meo-tab') === '1'; } catch { }
    if (forget && !tab) { await c.auth.signOut({ scope: 'local' }).catch(() => {}); try { localStorage.removeItem('meo-forget'); } catch { } }
    const { data } = await c.auth.getSession();
    user = data.session?.user || null;
    if (user) await pull();
  } catch (e) {
    console.warn('Không kết nối được máy chủ, tạm học ngoại tuyến', e);
  }
  store.onChange(schedulePush);
  return user;
};

const friendly = e => {
  const m = String(e?.message || e);
  if (/Invalid login/i.test(m)) return 'Email hoặc mật khẩu chưa đúng.';
  if (/already registered/i.test(m)) return 'Email này đã có tài khoản, hãy đăng nhập.';
  if (/Password should be/i.test(m)) return 'Mật khẩu cần ít nhất 6 ký tự.';
  if (/Database error saving new user/i.test(m)) return 'Mã mời không đúng.';
  if (/Email not confirmed/i.test(m)) return 'Hãy mở email và bấm vào đường dẫn xác nhận trước.';
  const wait = m.match(/after (\d+) seconds?/i);
  if (wait) return `Bạn vừa bấm rồi, đợi ${wait[1]} giây rồi thử lại nhé.`;
  if (/rate limit/i.test(m)) return 'Hệ thống tạm giới hạn số lần gửi email. Đợi một lúc rồi thử lại, hoặc nhờ chủ nhà tắt "Confirm email" trong Supabase.';
  if (/permission denied/i.test(m)) return 'Máy chủ chưa cấp quyền đọc dữ liệu. Chủ nhà cần chạy lại đoạn lệnh cấp quyền trong Supabase.';
  return m;
};

export const checkInvite = async code => {
  const c = await client();
  const { data, error } = await c.rpc('check_invite', { code: code.trim().toUpperCase() });
  if (error) throw new Error(friendly(error));
  return data; // 'ok' | 'first' | 'bad'
};

export const signUp = async ({ email, password, name, invite }) => {
  const c = await client();
  const status = await checkInvite(invite || '');
  if (status === 'bad' && !(invite || '').trim()) throw new Error('Nhà đã có chủ nhà. Nếu bạn đã đăng ký rồi, hãy chọn Đăng nhập. Nếu là người thân, hãy nhập mã mời.');
  if (status === 'bad') throw new Error('Mã mời không đúng. Hãy hỏi người trong nhà mã mời mới nhất.');
  const { data, error } = await c.auth.signUp({
    email, password,
    // Link trong email xác nhận quay về đúng trang app (không phải trang gốc github.io)
    options: { emailRedirectTo: location.origin + location.pathname, data: { name, invite_code: (invite || '').trim().toUpperCase() } },
  });
  if (error) throw new Error(friendly(error));
  user = data.user;
  store.update(s => { s.name = name; });
  if (data.session) await push();
  return { needsConfirm: !data.session };
};

export const resendConfirm = async email => {
  const c = await client();
  const { error } = await c.auth.resend({ type: 'signup', email, options: { emailRedirectTo: location.origin + location.pathname } });
  if (error) throw new Error(friendly(error));
};

export const signIn = async ({ email, password }) => {
  const c = await client();
  const { data, error } = await c.auth.signInWithPassword({ email, password });
  if (error) throw new Error(friendly(error));
  user = data.user;
  await pull();
};

export const signOut = async () => {
  if (!configured()) return;
  const c = await client();
  // gửi nốt thay đổi chưa kịp đồng bộ (vd vừa đổi mèo) trước khi đăng xuất
  clearTimeout(pushTimer);
  if (user) await push().catch(() => {});
  await c.auth.signOut();
  user = null;
  owner = false;
};

// Lấy trạng thái trên máy chủ, gộp với máy này rồi đẩy ngược lên
export const pull = async () => {
  if (!user) return;
  const c = await client();
  const [{ data: row }, { data: prof }] = await Promise.all([
    c.from('user_state').select('state').eq('user_id', user.id).maybeSingle(),
    c.from('profiles').select('display_name, is_owner').eq('id', user.id).maybeSingle(),
  ]);
  owner = !!prof?.is_owner;
  const merged = row?.state ? store.merge(store.get(), row.state) : store.get();
  if (!merged.name && prof?.display_name) merged.name = prof.display_name;
  store.replace(merged);
  await push();
};

// Cột "cat" (mèo đại diện) cần chạy thêm SQL; nếu máy chủ chưa có thì bỏ qua cột này
let hasCatColumn = true;
const pushProfile = async (c, s) => {
  const row = { display_name: s.name || 'Mèo con', ...store.summary(), updated_at: new Date().toISOString() };
  if (hasCatColumn) {
    const { error } = await c.from('profiles').update({ ...row, cat: s.cat || 'black' }).eq('id', user.id);
    if (!error) return;
    if (!/cat/.test(error.message || '')) throw error;
    hasCatColumn = false;
  }
  const { error } = await c.from('profiles').update(row).eq('id', user.id);
  if (error) throw error;
};

export const push = async () => {
  if (!user) return;
  const c = await client();
  const s = store.get();
  await Promise.all([
    c.from('user_state').upsert({ user_id: user.id, state: s, updated_at: new Date().toISOString() }),
    pushProfile(c, s),
  ]);
};

function schedulePush() {
  if (!user) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => push().catch(e => console.warn('Đồng bộ lỗi, sẽ thử lại', e)), 1500);
}

window.addEventListener('online', () => { if (user) pull().catch(() => {}); });

export const leaderboard = async () => {
  if (!user) return null;
  const c = await client();
  const { data, error } = await c.from('profiles')
    .select('*')
    .order('week_xp', { ascending: false });
  if (error) throw new Error(friendly(error));
  return data;
};

export const family = async () => {
  if (!user) return null;
  const c = await client();
  const { data: prof, error: e1 } = await c.from('profiles').select('is_owner, family_id').eq('id', user.id).maybeSingle();
  if (e1) throw new Error(friendly(e1));
  if (!prof) return null;
  const { data: fam, error: e2 } = await c.from('families').select('name, invite_code').eq('id', prof.family_id).maybeSingle();
  if (e2) throw new Error(friendly(e2));
  return { ...fam, isOwner: prof.is_owner };
};

export const rotateInvite = async () => {
  const c = await client();
  const { data, error } = await c.rpc('rotate_invite');
  if (error) throw new Error(friendly(error));
  return data;
};
