import { beforeAll, describe, expect, it } from 'vitest';
import { makeDb, type TestDb } from './helpers';

// The admins can put a group in any hour with any PM before the group has
// booked (both sides agreed on another time); the group fills in what it
// wants to discuss later, and the hour stays where the admins put it.
describe('a session the admins placed', () => {
  let db: TestDb;
  let admin: string;
  let g4: string;
  let w7: number;
  const ids: Record<string, number> = {};
  const fields = { p_questions: 'q', p_progress: 'p', p_link: 'https://drive.google.com/x' };
  const join = async (code: string, name: string) => (await db.call('oh_join', { p_code: code, p_name: name })).token as string;
  const msg = async () => (await db.one('select app.discord_message($1, $2) as m', [ids.g4, w7])).m;
  const sessions = async () =>
    (await db.sql(`select a.d::text, to_char(a.t, 'HH24:MI') as t, a.teacher_id from app.appointments a
                    where a.week_id = $1 and a.group_id = $2 and a.status = 'confirmed'`, [w7, ids.g4])).map(
      (r: any) => `${r.d} ${r.t} ${r.teacher_id}`,
    );
  const place = async () => {
    await db.call('oh_admin_assign', { p_token: admin, p_week: w7, p_group: ids.g4, p_teacher: ids.Prolong, p_d: '2026-10-21', p_t: '10:00', p_force: true });
    await db.call('oh_admin_publish', { p_token: admin, p_week: w7 });
  };

  beforeAll(async () => {
    db = await makeDb();
    await db.setNow('2026-10-14T09:00:00+08:00'); // W7 (10/19-10/23) is open until 10/17 20:00
    const c = await db.codes();
    admin = await join(c.admin, '助教');
    g4 = await join(c.groups[4], '四');
    w7 = (await db.one(`select id from app.weeks where label = 'W7'`)).id;
    for (const g of await db.sql('select id, no from app.groups')) ids['g' + g.no] = g.id;
    for (const t of await db.sql('select id, name from app.teachers')) ids[t.name] = t.id;
    await db.call('oh_admin_save', { p_token: admin, p_kind: 'group', p: { id: ids.g4, teacher_id: ids.Prolong, slot_dow: 4, slot_time: '10:00' } });
  });

  it('puts a group that has not booked in another hour, before the deadline', async () => {
    await place();
    expect(await sessions()).toEqual([`2026-10-21 10:00 ${ids.Prolong}`]);
    const st = await db.call('oh_student_state', { p_token: g4, p_week: w7 });
    expect(st.request).toBeNull();
    expect(st.appointments).toEqual([expect.objectContaining({ d: '2026-10-21', t: '10:00', status: 'confirmed', topic: null })]);
  });

  it('shows it as booked on Discord and asks for the content', async () => {
    const m = await msg();
    expect(m.content).toContain('已排定 Office Hour\n### 10/21（三）10:00–11:00');
    expect(m.content).toContain('助教 幫你們排的 · 按「填寫內容」');
    const labels = m.components[0].components.map((b: any) => b.label);
    expect(labels[0]).toBe('填寫內容');
    expect(labels).not.toContain('不預約');
  });

  it('keeps the hour when the group fills in what to discuss', async () => {
    await db.call('oh_booking_save', { p_token: g4, p_week: w7, p_topic: '題目', ...fields, p_version: null });
    expect(await sessions()).toEqual([`2026-10-21 10:00 ${ids.Prolong}`]);
    expect((await msg()).content).toContain('✅ W7 已預約 Office Hour\n### 10/21（三）10:00–11:00');
  });

  it('still shows it as booked after the deadline, content or not', async () => {
    const st = await db.call('oh_student_state', { p_token: g4, p_week: w7 });
    await db.call('oh_booking_skip', { p_token: g4, p_week: w7, p_version: st.request.version });
    expect(await sessions()).toEqual([]);
    await place();
    await db.setNow('2026-10-17T20:30:00+08:00');
    const m = await msg();
    expect(m.content).toContain('已排定 Office Hour\n### 10/21（三）10:00–11:00');
    expect(m.content).not.toContain('填寫內容');
    expect(m.components[0]?.components.map((b: any) => b.label) ?? []).not.toContain('填寫內容');
  });
});
