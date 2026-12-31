import { useEffect, useState } from 'react';
import { API_BASE_URL } from '../config';

const buttonClass = 'rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium dark:border-[#343434] disabled:opacity-50';
const cellClass = 'px-4 py-3 text-left';
const formatDate = value => value ? new Date(value).toLocaleString() : '—';

export default function AdminMentorActivity() {
    const [mentor, setMentor] = useState(null);
    const [page, setPage] = useState(1);
    const [refresh, setRefresh] = useState(0);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        const path = mentor ? '/' + mentor._id : '';
        fetch(`${API_BASE_URL}/admin/mentor-activity${path}?page=${page}`, {
            headers: { Authorization: 'Bearer ' + localStorage.getItem('token') },
            signal: controller.signal,
        }).then(response => {
            if (!response.ok) throw new Error(response.status === 403
                ? 'Admin access is required.' : 'Could not load mentor activity.');
            return response.json();
        }).then(data => {
            if (!controller.signal.aborted) setResult(data);
        }).catch(err => {
            if (!controller.signal.aborted) setError(err.message);
        });
        return () => controller.abort();
    }, [mentor, page, refresh]);

    const load = (nextMentor, nextPage) => {
        setResult(null);
        setError('');
        setMentor(nextMentor);
        setPage(nextPage);
        setRefresh(value => value + 1);
    };
    const headings = mentor
        ? ['Student', 'Messages sent', 'Mentor replies', 'Awaiting reply', 'Last student message', 'Last mentor reply']
        : ['Mentor', 'Students who messaged', 'Messages received', 'Mentor replies', 'Awaiting reply', 'Booking requests', 'Latest message'];
    const rows = mentor ? result?.students : result?.mentors;

    return (
        <section aria-labelledby="mentor-activity-heading" className="rounded-2xl border border-gray-200 bg-white text-gray-900 dark:border-[#343434] dark:bg-[#181818] dark:text-gray-100">
            <div className="flex flex-wrap items-start justify-between gap-3 p-4 sm:p-6">
                <div>
                    <h2 id="mentor-activity-heading" className="text-xl font-semibold">
                        {mentor ? mentor.username + ' · Student conversations' : 'Mentor activity'}
                    </h2>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        {mentor ? 'Message counts and timestamps for each student.'
                            : 'All-time activity. Awaiting reply counts student conversations where the latest message came from the student.'}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {mentor && <button className={buttonClass} onClick={() => load(null, 1)}>All mentors</button>}
                    <button className={buttonClass} onClick={() => load(mentor, page)}>Refresh</button>
                </div>
            </div>
            {error && <p role="alert" className="px-6 pb-6 text-sm text-red-600 dark:text-red-300">{error}</p>}
            {!result && !error && <p role="status" className="px-6 pb-6 text-sm">Loading mentor activity…</p>}
            {rows?.length === 0 && <p className="px-6 pb-6 text-sm">{mentor ? 'No student conversations on this page.' : 'No mentors on this page.'}</p>}
            {rows?.length > 0 && (
                <div className="overflow-x-auto">
                    <table className="w-full whitespace-nowrap text-sm">
                        <thead className="bg-gray-50 dark:bg-[#222222]">
                            <tr>{headings.map(heading => <th scope="col" className={cellClass} key={heading}>{heading}</th>)}</tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-[#343434]">
                            {mentor ? rows.map(row => (
                                <tr key={row.student._id}>
                                    <th scope="row" className={cellClass}>{row.student.username}</th>
                                    <td className={cellClass}>{row.received}</td>
                                    <td className={cellClass}>{row.replies}</td>
                                    <td className={cellClass}>{row.awaitingReply ? 'Yes' : 'No'}</td>
                                    <td className={cellClass}>{formatDate(row.lastReceivedAt)}</td>
                                    <td className={cellClass}>{formatDate(row.lastReplyAt)}</td>
                                </tr>
                            )) : rows.map(row => (
                                <tr key={row._id}>
                                    <th scope="row" className={cellClass}>
                                        <button onClick={() => load(row, 1)} className="text-blue-700 underline dark:text-blue-300">{row.username}</button>
                                    </th>
                                    <td className={cellClass}>{row.studentCount}</td>
                                    <td className={cellClass}>{row.received}</td>
                                    <td className={cellClass}>{row.replies}</td>
                                    <td className={cellClass}>{row.awaitingReply}</td>
                                    <td className={cellClass}>{row.bookingRequests} total · {row.pendingBookings} pending</td>
                                    <td className={cellClass}>{formatDate(row.lastReceivedAt)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {result && (page > 1 || result.hasMore) && (
                <div className="flex items-center justify-end gap-3 p-4 text-sm">
                    <button className={buttonClass} disabled={page === 1} onClick={() => load(mentor, page - 1)}>Previous</button>
                    <span>Page {page}</span>
                    <button className={buttonClass} disabled={!result.hasMore} onClick={() => load(mentor, page + 1)}>Next</button>
                </div>
            )}
        </section>
    );
}
