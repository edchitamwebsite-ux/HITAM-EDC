'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { savePitch } from '@/lib/data-store';
import { 
  Sparkles, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle, 
  Rocket, 
  ShieldCheck,
  Check
} from 'lucide-react';

export default function SubmitStartupIdeaPage() {
  const router = useRouter();

  const [name, setName] = React.useState('');
  const [tagline, setTagline] = React.useState('');
  const [problem, setProblem] = React.useState('');
  const [solution, setSolution] = React.useState('');
  const [targetAudience, setTargetAudience] = React.useState('');
  const [sector, setSector] = React.useState('AgriTech');
  const [stage, setStage] = React.useState('Ideation');
  const [founderNames, setFounderNames] = React.useState('');
  const [skillsNeeded, setSkillsNeeded] = React.useState('');
  const [deckUrl, setDeckUrl] = React.useState('');
  
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name || !tagline || !problem || !solution) {
      setError('Please fill in all required problem and solution fields.');
      return;
    }

    setIsSubmitting(true);

    try {
      const currentUserStr = typeof window !== 'undefined' ? localStorage.getItem('edc_current_user') : null;
      let leadEmail = 'student@hitam.org';
      if (currentUserStr) {
        try {
          const u = JSON.parse(currentUserStr);
          if (u.email) leadEmail = u.email;
        } catch {}
      }

      const payload = {
        name: name.trim(),
        tagline: tagline.trim(),
        problem: problem.trim(),
        solution: solution.trim(),
        target_audience: targetAudience || 'General Market',
        sector,
        stage,
        lead_email: leadEmail,
        founder_names: founderNames.split(',').map(s => s.trim()).filter(Boolean),
        skills_needed: skillsNeeded.split(',').map(s => s.trim()).filter(Boolean),
        deck_url: deckUrl.trim(),
        status: 'Under_Review' as const,
      };

      const res = await fetch('/api/startups/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const apiData = await res.json().catch(() => null);
      if (!res.ok || !apiData?.success) {
        setError(apiData?.error || 'Submission failed validation or server check. Ensure problem & solution are at least 10 characters.');
        return;
      }

      const savedRecord = {
        id: apiData.id || apiData.data?.id,
        ...payload,
        ...(apiData.data || {}),
        created_at: apiData.data?.created_at || new Date().toISOString(),
      };

      savePitch(savedRecord);

      let existing: any[] = [];
      try {
        existing = JSON.parse(localStorage.getItem('edc_my_startups') || '[]');
      } catch {}
      existing.unshift(savedRecord);
      localStorage.setItem('edc_my_startups', JSON.stringify(existing));

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Submission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-slate-700 min-h-screen pb-16">
      
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0] py-10 sm:py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link href="/startups" className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#437BC1] hover:text-[#1D3461] transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Startup Hub
          </Link>

          <div className="space-y-1.5">
            <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block">
              Catalyst Venture Foundry
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D3461] tracking-tight font-heading">
              Submit Your Startup Idea
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
              Submit your venture blueprint for faculty evaluation, makerspace bay allocation, and seed grant mentorship.
            </p>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

          <Card className="border-[#E2E8F0] bg-white rounded-md p-6 sm:p-8">
            {success ? (
              <div className="text-center py-10 space-y-5">
                <div className="inline-flex p-4 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
                  <Check className="h-10 w-10" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#1D3461] font-heading">Idea Blueprint Submitted</h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                    Your venture <strong>{name}</strong> has been logged into the EDC Innovation Registry. The faculty incubation panel will review your application for the upcoming Catalyst Cohort.
                  </p>
                </div>

                <div className="pt-4 flex justify-center gap-3">
                  <Link 
                    href="/dashboard"
                    className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-[#1D3461] text-white hover:bg-[#174581] text-xs font-semibold transition-colors"
                  >
                    View in My Portal
                  </Link>
                  <Link 
                    href="/startups"
                    className="inline-flex items-center justify-center px-4 py-2 rounded-md border border-[#E2E8F0] text-[#1D3461] hover:bg-slate-50 text-xs font-semibold transition-colors"
                  >
                    Browse Startups
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {error && (
                  <div className="p-3.5 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Section 1: Basic Identity */}
                <div className="space-y-4">
                  <h3 className="text-[11px] font-mono font-bold text-[#437BC1] uppercase tracking-wider">
                    1. Venture Identity
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Startup / Project Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. NextGen Autonomous Robotics"
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Primary Sector *
                      </label>
                      <select
                        value={sector}
                        onChange={(e) => setSector(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
                      >
                        <option value="AgriTech">AgriTech</option>
                        <option value="CleanTech_Hardware">CleanTech & Hardware</option>
                        <option value="AI_SaaS">AI & Enterprise SaaS</option>
                        <option value="DeepTech">DeepTech & Robotics</option>
                        <option value="HealthTech">HealthTech & BioTech</option>
                        <option value="EdTech">EdTech</option>
                        <option value="Consumer_D2C">Consumer Products & D2C</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Elevator Tagline *
                    </label>
                    <input
                      type="text"
                      required
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder="One concise sentence explaining what you build"
                      className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
                    />
                  </div>
                </div>

                {/* Section 2: Problem & Proposed Solution */}
                <div className="space-y-4 pt-5 border-t border-[#E2E8F0]">
                  <h3 className="text-[11px] font-mono font-bold text-[#437BC1] uppercase tracking-wider">
                    2. Problem & Solution Blueprint
                  </h3>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      What is the specific problem you are solving? *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={problem}
                      onChange={(e) => setProblem(e.target.value)}
                      placeholder="Detail who faces this problem and why existing alternatives fall short..."
                      className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Proposed Solution & Architecture *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={solution}
                      onChange={(e) => setSolution(e.target.value)}
                      placeholder="Describe your product, prototype, software stack, or hardware design..."
                      className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Target Market / Audience
                      </label>
                      <input
                        type="text"
                        value={targetAudience}
                        onChange={(e) => setTargetAudience(e.target.value)}
                        placeholder="e.g. Agritech co-ops, clinics, campus teams"
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Current Development Stage
                      </label>
                      <select
                        value={stage}
                        onChange={(e) => setStage(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
                      >
                        <option value="Ideation">Ideation (Research & Concept)</option>
                        <option value="Problem_Validated">Problem Validated (Customer Interviews done)</option>
                        <option value="MVP_Built">MVP Built (Functioning Prototype)</option>
                        <option value="Early_Traction">Early Traction (Pilot Customers / Pilots)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Section 3: Team & Talent Needs */}
                <div className="space-y-4 pt-5 border-t border-[#E2E8F0]">
                  <h3 className="text-[11px] font-mono font-bold text-[#437BC1] uppercase tracking-wider">
                    3. Team & Collaboration
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Founders / Team Members (comma separated)
                      </label>
                      <input
                        type="text"
                        value={founderNames}
                        onChange={(e) => setFounderNames(e.target.value)}
                        placeholder="e.g. Lead Founder (CSE), Co-Lead (ECE)"
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Skills You Want to Recruit on Campus
                      </label>
                      <input
                        type="text"
                        value={skillsNeeded}
                        onChange={(e) => setSkillsNeeded(e.target.value)}
                        placeholder="e.g. Flutter, Embedded C, UI/UX, Operations"
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Pitch Deck / CAD / Demo Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={deckUrl}
                      onChange={(e) => setDeckUrl(e.target.value)}
                      placeholder="https://drive.google.com/file/..."
                      className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
                    />
                  </div>
                </div>

                {/* Submit button */}
                <div className="pt-5 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#437BC1]" />
                    Protected under EDC Student IP Charter
                  </span>

                  <div className="flex gap-3 w-full sm:w-auto justify-end">
                    <Link 
                      href="/startups"
                      className="inline-flex items-center justify-center px-3.5 py-2 rounded-md border border-[#E2E8F0] text-slate-700 hover:bg-slate-50 text-xs font-medium transition-colors"
                    >
                      Cancel
                    </Link>
                    <Button 
                      type="submit" 
                      variant="steel-primary" 
                      size="md" 
                      isLoading={isSubmitting}
                      className="text-xs px-6 gap-1.5"
                    >
                      <Sparkles className="h-4 w-4" />
                      Submit Idea for Evaluation
                    </Button>
                  </div>
                </div>

              </form>
            )}
          </Card>

        </div>
      </section>

    </div>
  );
}
