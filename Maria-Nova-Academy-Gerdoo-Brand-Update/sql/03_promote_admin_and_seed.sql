-- ============================================================================
-- Maria Nova Academy — 03_promote_admin_and_seed.sql
-- مرحله ۳ (پس از اولین ثبت‌نام خودت در اپ): ارتقای حساب خودت به مدیر (admin)
-- ایمیل واقعی خودت را جایگزین YOUR_ADMIN_EMAIL@example.com کن و اجرا کن.
-- ============================================================================

-- 1) ارتقای حساب خودت به مدیر (دسترسی به پنل ادمین و کل محتوا)
update public.profiles
set role = 'admin', updated_at = now()
where email = 'YOUR_ADMIN_EMAIL@example.com';

-- 2) (اختیاری) فعال کردن اشتراک تستی ۳۰ روزه برای یک ایمیل تستِ هنرجو
-- insert into public.subscriptions (user_id, plan_code, status, current_period_start, current_period_end, payment_provider)
-- select id, 'monthly_pro', 'active', now(), now() + interval '30 days', 'manual_test'
-- from public.profiles
-- where email = 'TEST_STUDENT_EMAIL@example.com';
