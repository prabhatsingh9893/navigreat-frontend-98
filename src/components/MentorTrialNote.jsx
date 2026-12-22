export default function MentorTrialNote({ remaining, paidRemaining, wordCount, limit, error }) {
    return (
        <div className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
            <p role="status">
                {remaining === null
                    ? 'Checking mentor message allowance…'
                    : remaining === 0
                        ? paidRemaining > 0 ? `${paidRemaining} mentor message credits left · ${wordCount}/${limit} words`
                            : 'Mentor message allowance used up.'
                        : `${remaining} of 3 free mentor messages left · ${wordCount}/${limit} words`}
            </p>
            {error && <p role="alert" className="text-red-700 dark:text-red-300">{error}</p>}
        </div>
    );
}
