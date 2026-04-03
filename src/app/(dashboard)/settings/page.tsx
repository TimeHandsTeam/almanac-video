import { SocialAccountList } from '@/components/social/SocialAccountList';

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-white mb-8">Settings</h1>

      {/* Profile section */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold text-white mb-4">Profile</h2>
        <div className="rounded-xl border border-[#2A2A2A] bg-[#111111] p-6">
          <p className="text-sm text-[#A0A0A0]">
            Profile settings are managed through your account provider.
          </p>
        </div>
      </section>

      {/* Social accounts section */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold text-white mb-4">Connected Accounts</h2>
        <div className="rounded-xl border border-[#2A2A2A] bg-[#111111] p-6">
          <SocialAccountList />
        </div>
      </section>

      {/* Default voice placeholder */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold text-white mb-4">Default Voice</h2>
        <div className="rounded-xl border border-[#2A2A2A] bg-[#111111] p-6">
          <p className="text-sm text-[#A0A0A0]">
            Voice selection will be available in a future update.
          </p>
        </div>
      </section>
    </div>
  );
}
