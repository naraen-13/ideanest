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
  { icon: LightBulbIcon, title: 'Idea Submission', desc: 'Structure your startup idea with problem, solution, market analysis, and monetization strategy.' },
  { icon: UserGroupIcon, title: 'Collaboration', desc: 'Invite co-founders, advisors, and mentors. Comment, vote, and build together.' },
  { icon: ChartBarIcon, title: 'Idea Validation', desc: 'Get structured feedback from experts. Track your validation score in real-time.' },
  { icon: CurrencyDollarIcon, title: 'Investor Marketplace', desc: 'Connect with verified investors. Pitch your validated ideas and secure funding.' },
  { icon: ShieldCheckIcon, title: 'Role-Based Access', desc: 'Creators, Collaborators, Investors, and Admins each get tailored experiences.' },
  { icon: RocketLaunchIcon, title: 'Progress Tracking', desc: 'Set milestones, track traction, and take your idea from concept to launch.' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
              Turn Ideas Into<br />
              <span className="text-primary-200">Validated Startups</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-100 mb-8 max-w-2xl">
              IdeaNest is the collaborative platform where startup ideas get structured, validated,
              and connected with investors — all in one place.
            </p>
            <div className="flex flex-wrap gap-4">
              {user ? (
                <>
                  <Link to="/ideas/new" className="bg-white text-primary-700 px-8 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-colors">
                    Submit an Idea
                  </Link>
                  <Link to="/ideas" className="border-2 border-primary-300 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-600 transition-colors">
                    Explore Ideas
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="bg-white text-primary-700 px-8 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-colors">
                    Get Started Free
                  </Link>
                  <Link to="/ideas" className="border-2 border-primary-300 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-600 transition-colors">
                    Browse Ideas
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: 'Ideas Submitted', value: '500+' },
              { label: 'Active Creators', value: '1,200+' },
              { label: 'Investor Connections', value: '150+' },
              { label: 'Validated Ideas', value: '80+' },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-3xl md:text-4xl font-extrabold text-primary-600">{s.value}</div>
                <div className="text-sm text-gray-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">Everything You Need</h2>
          <p className="text-gray-500 max-w-2xl mx-auto">From ideation to investment, IdeaNest provides the complete toolkit for startup idea management.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f) => (
            <div key={f.title} className="card p-6">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mb-4">
                <f.icon className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">How It Works</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'Submit', desc: 'Structure your idea with our guided template' },
              { step: '02', title: 'Validate', desc: 'Get expert feedback and build your validation score' },
              { step: '03', title: 'Collaborate', desc: 'Build your team with co-founders and mentors' },
              { step: '04', title: 'Connect', desc: 'Pitch to investors and secure funding' },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-16 h-16 bg-primary-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                  {s.step}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-sm text-gray-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Ready to Validate Your Idea?</h2>
          <p className="text-primary-200 mb-8 text-lg">Join thousands of innovators building the next big thing.</p>
          <Link to={user ? '/ideas/new' : '/register'} className="bg-white text-primary-700 px-10 py-3.5 rounded-lg font-semibold hover:bg-primary-50 transition-colors inline-block">
            {user ? 'Submit Your Idea' : 'Create Free Account'}
          </Link>
        </div>
      </section>
    </div>
  );
}
