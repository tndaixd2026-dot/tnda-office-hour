// The SQL that defines the backend. The same files are pushed to Supabase,
// run by the test suite, and executed in the browser for the demo.
import schema from '../../supabase/migrations/20261013000001_schema.sql?raw';
import api from '../../supabase/migrations/20261013000002_api.sql?raw';
import discord from '../../supabase/migrations/20261014000003_discord.sql?raw';
import expiry from '../../supabase/migrations/20261014000004_session_expiry.sql?raw';
import privateRealtime from '../../supabase/migrations/20261014000005_private_realtime.sql?raw';
import calendarFeeds from '../../supabase/migrations/20261014000006_calendar_feeds.sql?raw';
import nameLogin from '../../supabase/migrations/20261016000007_name_login.sql?raw';
import adminNameLogin from '../../supabase/migrations/20261016000008_admin_name_login.sql?raw';
import oneGroupPerSlot from '../../supabase/migrations/20261016000009_one_group_per_slot.sql?raw';
import tdLessons from '../../supabase/migrations/20261019000010_td_lessons.sql?raw';
import tdCalendarByTeacher from '../../supabase/migrations/20261019000011_td_calendar_by_teacher.sql?raw';
import teamView from '../../supabase/migrations/20261019000012_team_view.sql?raw';
import weekDeadline from '../../supabase/migrations/20261019000013_week_deadline.sql?raw';
import weeklyMail from '../../supabase/migrations/20261019000014_weekly_mail.sql?raw';
import mailPreviewNote from '../../supabase/migrations/20261019000015_mail_preview_note.sql?raw';
import taReminder from '../../supabase/migrations/20261019000016_ta_reminder.sql?raw';
import tdResidency from '../../supabase/migrations/20261019000017_td_residency.sql?raw';
import pmMeetRoom from '../../supabase/migrations/20261020000018_pm_meet_room.sql?raw';
import tdMeetRoom from '../../supabase/migrations/20261020000019_td_meet_room.sql?raw';
import mailDesign from '../../supabase/migrations/20261020000020_mail_design.sql?raw';
import requestQuestions from '../../supabase/migrations/20261020000021_request_questions.sql?raw';
import mailRobust from '../../supabase/migrations/20261020000022_mail_robust.sql?raw';
import monday8am from '../../supabase/migrations/20261020000023_monday_8am.sql?raw';
import tdUnits from '../../supabase/migrations/20261020000024_td_units.sql?raw';
import tdUnitOutline from '../../supabase/migrations/20261021000025_td_unit_outline.sql?raw';
import tdTypeRatio from '../../supabase/migrations/20261021000026_td_type_ratio.sql?raw';
import importSafeupdate from '../../supabase/migrations/20261021000027_import_safeupdate.sql?raw';
import groupTeacher from '../../supabase/migrations/20261022000028_group_teacher.sql?raw';
import groupTwoTeachers from '../../supabase/migrations/20261022000029_group_two_teachers.sql?raw';
import appName from '../../supabase/migrations/20261022000030_app_name.sql?raw';
import weeklyFixedSlot from '../../supabase/migrations/20261025000031_weekly_fixed_slot.sql?raw';
import bookAhead from '../../supabase/migrations/20261026000032_book_ahead.sql?raw';
import discordAsk from '../../supabase/migrations/20261026000033_discord_ask.sql?raw';
import discordFormat from '../../supabase/migrations/20261027000034_discord_format.sql?raw';
import discordReminders from '../../supabase/migrations/20261027000035_discord_reminders.sql?raw';
import discordButtonWords from '../../supabase/migrations/20261027000036_discord_button_words.sql?raw';
import mailSaturday from '../../supabase/migrations/20261031000037_mail_saturday.sql?raw';
import mailFooter from '../../supabase/migrations/20261031000038_mail_footer.sql?raw';
import discordCron from '../../supabase/migrations/20261101000039_discord_cron.sql?raw';
import sharedSlot from '../../supabase/migrations/20261106000040_shared_slot.sql?raw';
import adminPlaced from '../../supabase/migrations/20261218000041_admin_placed.sql?raw';
import seed from '../../supabase/seed.sql?raw';

// Supabase provides these roles and the realtime schema; a bare Postgres
// (PGlite) needs stand-ins. realtime.send becomes a NOTIFY so the demo
// engine can still push changes to the UI.
export const BOOTSTRAP = `
create role anon nologin;
create role authenticated nologin;
create schema realtime;
create function realtime.send(payload jsonb, event text, topic text, private boolean default true)
returns void language sql as $$ select pg_notify('oh_sync', payload::text) $$;
`;

export const MIGRATIONS = [schema, api, discord, expiry, privateRealtime, calendarFeeds, nameLogin, adminNameLogin, oneGroupPerSlot, tdLessons, tdCalendarByTeacher, teamView, weekDeadline, weeklyMail, mailPreviewNote, taReminder, tdResidency, pmMeetRoom, tdMeetRoom, mailDesign, requestQuestions, mailRobust, monday8am, tdUnits, tdUnitOutline, tdTypeRatio, importSafeupdate, groupTeacher, groupTwoTeachers, appName, weeklyFixedSlot, bookAhead, discordAsk, discordFormat, discordReminders, discordButtonWords, mailSaturday, mailFooter, discordCron, sharedSlot, adminPlaced];
export const SEED = seed;
