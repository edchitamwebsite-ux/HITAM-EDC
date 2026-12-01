'use client';

import * as React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { saveInquiryAsync } from '@/lib/data-store';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';
import { 
  MapPin, 
  Mail, 
  Clock, 
  Send, 
  CheckCircle2, 
  ExternalLink
} from 'lucide-react';

export default function ContactPage() {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [subject, setSubject] = React.useState('General Inquiry');
  const [message, setMessage] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [content, setContent] = React.useState<SiteContent | null>(null);

  React.useEffect(() => {
    setContent(getSiteContent());
    const handleUpdate = () => setContent(getSiteContent());
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
  }, []);

  const contact = content?.contactPage || DEFAULT_SITE_CONTENT.contactPage;
  const brand = content?.brand || DEFAULT_SITE_CONTENT.brand;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await saveInquiryAsync({
        name: name.trim(),
        email: email.trim(),
        subject,
        message: message.trim(),
        status: 'New',
      });
      if (!res.success) {
        setSubmitError(res.error || 'Could not send message. Please check your inputs and try again.');
        return;
      }
      setSubmitted(true);
    } catch {
      setSubmitError('Network error transmitting your inquiry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-slate-700 min-h-screen pb-16">
      <PageHeader
        eyebrow={contact.header.badge}
        title={contact.header.title}
        description={contact.header.description}
      />

      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Contact Information & Physical Campus */}
            <div className="lg:col-span-5 space-y-6">
              
              <Card className="border-[#E2E8F0] bg-[#F8FAFC] p-6 space-y-6">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block mb-1">
                    Campus Secretariat
                  </span>
                  <h2 className="text-lg font-bold text-[#1D3461] font-heading">{contact.secretariatTitle}</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {contact.secretariatSubtitle}
                  </p>
                </div>

                <div className="space-y-4 text-xs text-slate-600 border-t border-[#E2E8F0] pt-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-[#437BC1] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#1D3461] block">Campus Address</span>
                      <span>
                        Hyderabad Institute of Technology and Management (HITAM)<br />
                        Gowdavelly, Medchal, Hyderabad, Telangana 501401
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="h-4 w-4 text-[#437BC1] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#1D3461] block">Official Email</span>
                      <a href={`mailto:${contact.email || brand.contactEmail}`} className="text-[#437BC1] font-mono font-medium hover:underline">
                        {contact.email || brand.contactEmail}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="h-4 w-4 text-[#437BC1] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#1D3461] block">Operating Hours</span>
                      <span>{contact.officeHours || brand.officeHours}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0]">
                  <a
                    href="https://maps.google.com/?q=HITAM+Hyderabad"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-[#E2E8F0] bg-white text-xs font-semibold text-[#1D3461] hover:bg-slate-50 transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#437BC1]" />
                    Open in Google Maps
                  </a>
                </div>
              </Card>

            </div>

            {/* Inquiry Form */}
            <div className="lg:col-span-7">
              <Card className="border-[#E2E8F0] bg-white p-6 sm:p-8">
                {submitted ? (
                  <div className="text-center py-12 space-y-4">
                    <div className="inline-flex p-3 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h3 className="text-xl font-bold text-[#1D3461] font-heading">Message Transmitted</h3>
                    <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                      Thank you for contacting EDC HITAM. The student executive desk will reply to <strong>{email}</strong> within 24 business hours.
                    </p>
                    <Button variant="outline" size="sm" onClick={() => setSubmitted(false)} className="text-xs">
                      Send Another Message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="border-b border-[#E2E8F0] pb-3">
                      <h3 className="text-lg font-bold text-[#1D3461] font-heading">Direct Inquiry</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Submit your query, partnership request, or speaker proposal.
                      </p>
                    </div>

                    {submitError && (
                      <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                        {submitError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Your Full Name *</label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Student Innovator or Partner"
                          className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="e.g. innovator@hitam.org"
                          className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">Topic / Category</label>
                      <select
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
                      >
                        <option value="General Inquiry">General Inquiry</option>
                        <option value="Event Registration Assistance">Event Registration Assistance</option>
                        <option value="Startup Incubation / Bay Space">Startup Incubation / Bay Space</option>
                        <option value="Corporate Sponsorship & Partnerships">Corporate Sponsorship & Partnerships</option>
                        <option value="Guest Speaker / Workshop Proposal">Guest Speaker / Workshop Proposal</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">Message *</label>
                      <textarea
                        rows={5}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Please write your detailed inquiry or proposal..."
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
                      />
                    </div>

                    <div className="pt-2 flex justify-end">
                      <Button 
                        type="submit" 
                        variant="steel-primary" 
                        size="md" 
                        isLoading={isSubmitting}
                        className="text-xs px-6 gap-2"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send Official Inquiry
                      </Button>
                    </div>
                  </form>
                )}
              </Card>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
