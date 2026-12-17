import React from 'react';
import PageTransition from '../components/PageTransition';

const AppPrivacy = () => {
    return (
        <PageTransition>
            <div className="bg-black min-h-screen pt-32 pb-20">
                <div className="container mx-auto px-6 max-w-4xl">
                    <div className="bg-neutral-900 rounded-2xl shadow-sm p-5 md:p-12 border border-white/10">
                        <h1 className="text-4xl font-extrabold text-white mb-6">Privacy Policy</h1>
                        <p className="text-neutral-300 mb-8">Last Updated: January 07, 2026</p>

                        <details className="rounded-xl bg-black/40 p-4 mb-7">
                            <summary className="cursor-pointer text-teal-300 font-semibold">Jump to a section</summary>
                            <nav className="grid gap-2 mt-4 text-sm text-neutral-200">
                                <a className="hover:underline" href="#section-1">1. Introduction</a>
                                <a className="hover:underline" href="#section-2">2. Information We Collect</a>
                                <a className="hover:underline" href="#section-3">3. How We Use Your Information</a>
                                <a className="hover:underline" href="#section-4">4. Sharing Your Information</a>
                                <a className="hover:underline" href="#section-5">5. Google & Zoom Data</a>
                                <a className="hover:underline" href="#section-6">6. Contact Us</a>
                            </nav>
                        </details>
                        <div className="prose prose-invert max-w-none leading-7">
                            <h2 id="section-1" className="scroll-mt-24 text-xl font-bold text-white mt-9 mb-3">1. Introduction</h2>
                            <p className="mb-4 text-neutral-300">
                                Welcome to <strong>NaviGreat</strong> (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). We are committed to protecting your personal information and your right to privacy.
                                If you have any questions or concerns about this policy, or our practices with regards to your personal information, please contact us at support@navigreat.com.
                            </p>

                            <h2 id="section-2" className="scroll-mt-24 text-xl font-bold text-white mt-9 mb-3">2. Information We Collect</h2>
                            <p className="mb-4 text-neutral-300">
                                We collect personal information that you voluntarily provide to us when you register on the website, express an interest in obtaining information about us or our products and services, when you participate in activities on the website or otherwise when you contact us.
                            </p>
                            <ul className="list-disc pl-6 mb-4 text-neutral-300">
                                <li><strong>Personal Information Provided by You:</strong> We collect names; email addresses; passwords; contact preferences; and other similar information.</li>
                                <li><strong>Social Media Login Data:</strong> We may provide you with the option to register with us using your existing social media account details, like your Facebook, Twitter or other social media account.</li>
                            </ul>

                            <h2 id="section-3" className="scroll-mt-24 text-xl font-bold text-white mt-9 mb-3">3. How We Use Your Information</h2>
                            <p className="mb-4 text-neutral-300">
                                We use personal information collected via our website for a variety of business purposes described below. We process your personal information for these purposes in reliance on our legitimate business interests, in order to enter into or perform a contract with you, with your consent, and/or for compliance with our legal obligations.
                            </p>
                            <ul className="list-disc pl-6 mb-4 text-neutral-300">
                                <li>To facilitate account creation and logon process.</li>
                                <li>To send you marketing and promotional communications.</li>
                                <li>To send administrative information to you.</li>
                                <li>To protect our Services.</li>
                            </ul>

                            <h2 id="section-4" className="scroll-mt-24 text-xl font-bold text-white mt-9 mb-3">4. Sharing Your Information</h2>
                            <p className="mb-4 text-neutral-300">
                                We only share information with your consent, to comply with laws, to provide you with services, to protect your rights, or to fulfill business obligations.
                            </p>

                            <h2 id="section-5" className="scroll-mt-24 text-xl font-bold text-white mt-9 mb-3">5. Google & Zoom Data</h2>
                            <p className="mb-4 text-neutral-300">
                                If you choose to link your Google or Zoom accounts, we access only the data necessary to facilitate logins and meeting scheduling (e.g., your email, name, and meeting snippets). We do not store your passwords or sensitive personal data from these services.
                            </p>

                            <h2 id="section-6" className="scroll-mt-24 text-xl font-bold text-white mt-9 mb-3">6. Contact Us</h2>
                            <p className="mb-4 text-neutral-300">
                                If you have any questions about this Privacy Policy, please contact us at <a href="mailto:support@navigreat.com" className="text-teal-300 hover:underline">support@navigreat.com</a>.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </PageTransition>
    );
};

export default AppPrivacy;
