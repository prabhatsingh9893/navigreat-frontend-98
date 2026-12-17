import React from 'react';
import { ArrowRight, BookOpen, Heart, Zap, Globe, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FadeIn } from '../components/Animations';
import PageTransition from '../components/PageTransition';

const values = [
  {
    icon: <BookOpen size={26} />,
    title: 'Quality First',
    desc: 'We manually verify every mentor. No shortcuts, no compromises on the quality of guidance you receive.',
    grad: 'from-teal-500 to-teal-600',
  },
  {
    icon: <Heart size={26} />,
    title: 'Student-Centric',
    desc: 'Every feature we build starts with one question: does this make students more successful?',
    grad: 'from-amber-400 to-orange-500',
  },
  {
    icon: <Globe size={26} />,
    title: 'Democratise Access',
    desc: 'Great mentorship shouldn\'t be a privilege. We\'re making it accessible to every deserving student.',
    grad: 'from-sky-500 to-cyan-600',
  },
  {
    icon: <Zap size={26} />,
    title: 'Speed & Simplicity',
    desc: 'Compare profiles, choose a time and bring your questions to a one-on-one session.',
    grad: 'from-cyan-500 to-teal-600',
  },
];

const AboutPage = () => {
  return (
    <PageTransition>
      <div className="font-sans bg-slate-50 dark:bg-[#080808] text-slate-900 dark:text-slate-100 pt-20">


        <section className="inner-hero text-center px-5 py-16">
          <p className="eyebrow">About NaviGreat</p>
          <h1>College choices, <span>firsthand advice.</span></h1>
          <p>Ask students at IITs, NITs and other colleges what their classes, projects and internships are actually like.</p>
          <Link to="/mentors" className="btn-primary mt-7">Meet the mentors <ArrowRight size={18}/></Link>
        </section>
        <section className="grid lg:grid-cols-2 items-center gap-10 max-w-6xl mx-auto px-6 py-16">
          <img className="w-full rounded-3xl aspect-[5/4] object-cover" src="/campus-mentorship.jpg" alt="Two students working together on campus" />
          <div>
            <p className="eyebrow">Why we started</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mt-4">What a brochure can’t tell you</h2>
            <p className="text-neutral-300 leading-7 my-5">A syllabus lists the labs. A senior can explain what they built last week, how they found a project team and what they wish they had known before choosing their branch.</p>
            <p className="text-neutral-300 leading-7">NaviGreat gives you a place to ask those questions directly. Start with a decision you’re facing.</p>
            <ul className="mt-6 space-y-3">
              {['Compare two branches on your shortlist','Get feedback on an internship project','Practise explaining your work in an interview'].map(t => <li className="flex items-center gap-3" key={t}><CheckCircle size={18} className="text-teal-300 shrink-0"/>{t}</li>)}
            </ul>
          </div>
        </section>
      {/* ====== 4. OUR VALUES ====== */}
        <section className="py-24 bg-white dark:bg-slate-900/30">
          <div className="container mx-auto px-6">
            <FadeIn>
              <div className="text-center mb-16">
                <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300 text-sm font-bold tracking-wide mb-4 border border-cyan-200 dark:border-cyan-800">
                  Core Values
                </span>
                <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-4">
                  What Drives <span className="text-gradient-blue">Us</span>
                </h2>
              </div>
            </FadeIn>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((v, idx) => (
                <FadeIn key={idx} delay={idx * 0.1}>
                  <motion.div whileHover={{ y: -8 }} className="feature-card text-center p-8 group">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${v.grad} text-white flex items-center justify-center mx-auto mb-5 shadow-lg shadow-slate-200/60 dark:shadow-black/30 group-hover:scale-110 transition-transform duration-300`}>
                      {v.icon}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">{v.title}</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{v.desc}</p>
                  </motion.div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ====== 5. CTA ====== */}
        <section className="py-24 bg-slate-50 dark:bg-[#080808]">
          <div className="container mx-auto px-6">
            <FadeIn>
              <div className="relative overflow-hidden rounded-3xl p-12 md:p-16 text-center"
                style={{ background: 'linear-gradient(135deg, #111, #102924)' }}
              >
                <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10">
                  <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">Ready to find your path?</h2>
                  <p className="text-teal-200 text-lg max-w-xl mx-auto mb-10">
                    Join the NaviGreat community and get the guidance you deserve.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link to="/mentors"
                      className="bg-white text-teal-700 px-8 py-4 rounded-2xl font-bold hover:bg-teal-50 transition-all hover:-translate-y-1 shadow-xl flex items-center justify-center gap-2 group"
                    >
                      Find a Mentor <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <Link to="/contact"
                      className="bg-white/10 backdrop-blur-md border border-white/30 text-white px-8 py-4 rounded-2xl font-bold hover:bg-white/20 transition-all flex items-center justify-center gap-2"
                    >
                      Contact Us
                    </Link>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

      </div>
    </PageTransition>
  );
};

export default AboutPage;
