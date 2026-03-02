import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  LightBulbIcon,
  UserGroupIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  ShieldCheckIcon,
  RocketLaunchIcon,
} from '@heroicons/react/24/outline';

const features = [
  { icon: LightBulbIcon, title: 'Idea Submission', desc: 'Structure your startup idea with problem, solution, market analysis, and monetization strategy.', gradient: 'from-electric-500 to-electric-600' },
  { icon: UserGroupIcon, title: 'Collaboration', desc: 'Invite co-founders, advisors, and mentors. Comment, vote, and build together.', gradient: 'from-neon-500 to-neon-600' },
  { icon: ChartBarIcon, title: 'Idea Validation', desc: 'Get structured feedback from experts. Track your validation score in real-time.', gradient: 'from-flame-500 to-flame-600' },
  { icon: CurrencyDollarIcon, title: 'Investor Marketplace', desc: 'Connect with verified investors. Pitch your validated ideas and secure funding.', gradient: 'from-amber-500 to-amber-600' },
  { icon: ShieldCheckIcon, title: 'Role-Based Access', desc: 'Creators, Collaborators, Investors, and Admins each get tailored experiences.', gradient: 'from-sky-500 to-sky-600' },
  { icon: RocketLaunchIcon, title: 'Progress Tracking', desc: 'Set milestones, track traction, and take your idea from concept to launch.', gradient: 'from-rose-500 to-rose-600' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh" />
        <div className="absolute inset-0 bg-hero-glow" />
        <div className="absolute inset-0 dot-pattern opacity-40" />

        {/* Floating orbs */}
        <div className="absolute top-20 right-20 w-72 h-72 bg-electric-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-10 left-10 w-56 h-56 bg-neon-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-40 left-1/3 w-40 h-40 bg-flame-500/8 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36">
          <div className="max-w-3xl animate-slide-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-electric-500/10 border border-electric-500/20 rounded-full text-electric-400 text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-neon-400 rounded-full animate-pulse" />
              Open beta — 100% free to use
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold leading-[1.1] tracking-tight mb-6">
              Turn Ideas Into<br />
              <span className="gradient-text">Validated Startups</span>
            </h1>
            <p className="text-lg md:text-xl text-surface-400 mb-10 max-w-2xl leading-relaxed">
              IdeaNest is the collaborative platform where startup ideas get structured, validated,
              and connected with investors — all in one place.
            </p>
            <div className="flex flex-wrap gap-4">
              {user ? (
                <>
                  <Link to="/ideas/new" className="btn-primary !px-8 !py-3.5 text-base">
                    Submit an Idea
                  </Link>
                  <Link to="/ideas" className="btn-secondary !px-8 !py-3.5 text-base">
                    Explore Ideas
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn-primary !px-8 !py-3.5 text-base">
                    Get Started Free
                  </Link>
                  <Link to="/ideas" className="btn-secondary !px-8 !py-3.5 text-base">
                    Browse Ideas
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative border-y border-surface-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: 'Ideas Submitted', value: '500+', color: 'text-electric-400' },
              { label: 'Active Creators', value: '1,200+', color: 'text-neon-400' },
              { label: 'Investor Connections', value: '150+', color: 'text-flame-400' },
              { label: 'Validated Ideas', value: '80+', color: 'text-amber-400' },
            ].map((s) => (
              <div key={s.label} className="group">
                <div className={`text-3xl md:text-4xl font-extrabold ${s.color} font-mono tracking-tight`}>{s.value}</div>
                <div className="text-sm text-surface-500 mt-1 font-medium">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <h2 className="section-title text-white mb-4">Everything You Need</h2>
          <p className="text-surface-400 max-w-2xl mx-auto text-lg">From ideation to investment, IdeaNest provides the complete toolkit for startup idea management.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="card p-6 group hover-lift">
              <div className={`w-12 h-12 bg-gradient-to-br ${f.gradient} rounded-xl flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <f.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-surface-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="relative py-24">
        <div className="absolute inset-0 bg-surface-900/40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="section-title text-white mb-4">How It Works</h2>
            <p className="text-surface-400 text-lg">Four simple steps to transform your idea</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'Submit', desc: 'Structure your idea with our guided template', color: 'from-electric-500 to-electric-600' },
              { step: '02', title: 'Validate', desc: 'Get expert feedback and build your validation score', color: 'from-neon-500 to-neon-600' },
              { step: '03', title: 'Collaborate', desc: 'Build your team with co-founders and mentors', color: 'from-flame-500 to-flame-600' },
              { step: '04', title: 'Connect', desc: 'Pitch to investors and secure funding', color: 'from-amber-500 to-amber-600' },
            ].map((s, i) => (
              <div key={s.step} className="text-center group">
                <div className="relative inline-block mb-5">
                  <div className={`w-16 h-16 bg-gradient-to-br ${s.color} rounded-2xl flex items-center justify-center text-white text-xl font-bold font-mono shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    {s.step}
                  </div>
                  {i < 3 && <div className="hidden md:block absolute top-1/2 left-full w-full h-px bg-gradient-to-r from-surface-600 to-transparent -translate-y-1/2 ml-4" />}
                </div>
                <h3 className="font-semibold text-white mb-2">{s.title}</h3>
                <p className="text-sm text-surface-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-electric-600/10 via-neon-500/10 to-electric-600/10" />
        <div className="absolute -top-20 left-1/2 w-96 h-96 bg-electric-500/15 rounded-full blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <h2 className="section-title text-white mb-4">Ready to Validate Your Idea?</h2>
          <p className="text-surface-400 mb-10 text-lg">Join thousands of innovators building the next big thing.</p>
          <Link to={user ? '/ideas/new' : '/register'} className="btn-primary !px-10 !py-4 text-base">
            {user ? 'Submit Your Idea' : 'Create Free Account'}
          </Link>
        </div>
      </section>
    </div>
  );
}
