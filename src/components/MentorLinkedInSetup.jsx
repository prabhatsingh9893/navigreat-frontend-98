import { useState } from 'react';
import { Linkedin } from 'lucide-react';
import { API_BASE_URL } from '../config';

const fieldClass = 'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-teal-500 dark:border-white/15 dark:bg-[#181818] dark:text-white';

export default function MentorLinkedInSetup({ profile, onDismiss, onSave }) {
    const [linkedinUrl, setLinkedinUrl] = useState('');
    const [headline, setHeadline] = useState('');
    const [about, setAbout] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const copiedDetails = [headline.trim(), about.trim()].filter(Boolean);
    const existingBio = profile.about?.trim();
    const bio = [...new Set([existingBio, ...copiedDetails].filter(Boolean))].join('\n\n');

    const handleSubmit = async event => {
        event.preventDefault();
        if (saving) return;
        setSaving(true);
        setError('');
        try {
            const response = await fetch(`${API_BASE_URL}/mentors/${profile._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: 'Bearer ' + localStorage.getItem('token'),
                },
                body: JSON.stringify({
                    linkedinUrl: linkedinUrl.trim(),
                    ...(copiedDetails.length > 0 && { about: bio }),
                }),
            });
            const data = await response.json();
            if (!response.ok || !data.mentor?.linkedinUrl) {
                throw new Error(data.message || 'Could not save your LinkedIn profile.');
            }
            onSave({
                linkedinUrl: data.mentor.linkedinUrl,
                ...(copiedDetails.length > 0 && { about: data.mentor.about }),
            });
        } catch (err) {
            setError(err.message || 'Could not save your LinkedIn profile.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <section aria-labelledby="mentor-linkedin-heading" className="mb-8 rounded-2xl border border-teal-600/25 bg-white p-5 text-slate-900 dark:bg-[#111111] dark:text-white sm:p-6">
            <h2 id="mentor-linkedin-heading" className="flex items-center gap-2 text-lg font-bold">
                <Linkedin className="text-teal-600 dark:text-teal-400" size={20} aria-hidden="true" /> Add your LinkedIn profile
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Your LinkedIn link and any bio details you save will appear on your public NaviGreat mentor profile.
            </p>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <label className="block text-sm font-medium">
                    LinkedIn profile URL
                    <input className={fieldClass} type="url" required maxLength={300}
                        placeholder="https://www.linkedin.com/in/your-name/" value={linkedinUrl}
                        onChange={event => setLinkedinUrl(event.target.value)} />
                </label>
                <details className="rounded-xl border border-slate-200 p-3 dark:border-white/10">
                    <summary className="cursor-pointer text-sm font-medium">Add details copied from LinkedIn</summary>
                    <div className="mt-3 space-y-3">
                        <label className="block text-sm font-medium">
                            Headline (optional)
                            <input className={fieldClass} maxLength={220} value={headline}
                                onChange={event => setHeadline(event.target.value)} />
                        </label>
                        <label className="block text-sm font-medium">
                            About (optional)
                            <textarea className={fieldClass} rows={4} maxLength={2600} value={about}
                                onChange={event => setAbout(event.target.value)} />
                        </label>
                        {copiedDetails.length > 0 && (
                            <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-[#181818]">
                                <p className="font-semibold">Public bio preview</p>
                                <p className="mt-1 whitespace-pre-wrap break-words">{bio}</p>
                            </div>
                        )}
                    </div>
                </details>
                {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
                <div className="flex flex-wrap items-center gap-3">
                    <button type="submit" disabled={saving || !linkedinUrl.trim()}
                        className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                        {saving ? 'Saving…' : 'Save to mentor profile'}
                    </button>
                    <button type="button" disabled={saving} onClick={onDismiss}
                        className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                        Do this later
                    </button>
                </div>
            </form>
        </section>
    );
}
