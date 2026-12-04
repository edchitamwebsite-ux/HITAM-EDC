'use client';

import * as React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { saveInquiryAsync } from '@/lib/data-store';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';
import { MapPin, Mail, Clock, Send, CheckCircle2, ExternalLink } from 'lucide-react';
import { MaskedReveal, MagneticButton } from '@/components/motion/MotionPrimitives';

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
    <div className="bg-[#F5F2E9] text-[#15191A] min-h-screen pb-16">
      <PageHeader
        eyebrow={contact.header.badge}
        title={contact.header.title}
        description={contact.header.description}
      />

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-6">
              <MaskedReveal immediate>
                <div className="rounded-2xl border border-white/15 bg-[#102F35] text-white p-6 sm:p-8 space-y-6 shadow-elevated">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-[#65A88A] font-semibold tracking-wider block mb-1">
                      Campus Secretariat
                    </span>
                    <h2 className="text-lg font-semibold text-white font-heading">
                      {contact.secretariatTitle}
                    </h2>
                    <p className="text-xs text-[#F5F2E9]/75 mt-1">{contact.secretariatSubtitle}</p>
                  </div>

                  <div className="space-y-4 text-xs text-[#F5F2E9]/85 border-t border-white/10 pt-4">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-4 w-4 text-[#65A88A] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-white block">Campus Address</span>
                        <span>
                          Hyderabad Institute of Technology and Management (HITAM)
                          <br />
                          Gowdavelly, Medchal, Hyderabad, Telangana 501401
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Mail className="h-4 w-4 text-[#65A88A] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-white block">Official Email</span>
                        <a
                          href={`mailto:${contact.email || brand.contactEmail}`}
                          className="text-[#D5A45D] font-mono font-medium hover:underline"
                        >
                          {contact.email || brand.contactEmail}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock className="h-4 w-4 text-[#65A88A] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-white block">Operating Hours</span>
                        <span>{contact.officeHours || brand.officeHours}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <a
                      href="https://maps.google.com/?q=HITAM+Hyderabad"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full border border-white/20 bg-white/[0.08] text-xs font-semibold text-white hover:bg-white/[0.16] transition-colors"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-[#65A88A]" />
                      Open in Google Maps
                    </a>
                  </div>
                </div>
              </MaskedReveal>
            </div>

            <div className="lg:col-span-7">
              <MaskedReveal immediate delay={0.1}>
                <Card className="border-[#15191A]/10 bg-white p-6 sm:p-8 shadow-card">
                  {submitted ? (
                    <div className="text-center py-12 space-y-4">
                      <div className="inline-flex p-3 rounded-full bg-[#65A88A]/15 border border-[#65A88A]/40 text-[#102F35]">
                        <CheckCircle2 className="h-8 w-8" />
                      </div>
                      <h3 className="text-xl font-semibold text-[#15191A] font-heading">
                        Message Transmitted
                      </h3>
                      <p className="text-xs sm:text-sm text-[#424B4D] max-w-md mx-auto">
                        Thank you for contacting EDC HITAM. The student executive desk will reply to{' '}
                        <strong className="text-[#15191A]">{email}</strong> within 24 business hours.
                      </p>
                      <Button variant="outline" size="sm" onClick={() => setSubmitted(false)} className="text-xs">
                        Send Another Message
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="border-b border-[#15191A]/10 pb-3">
                        <h3 className="text-lg font-semibold text-[#15191A] font-heading">Direct Inquiry</h3>
                        <p className="text-xs text-[#424B4D] mt-0.5">
                          Submit your query, partnership request, or speaker proposal.
                        </p>
                      </div>

                      {submitError && (
                        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-800 font-medium">
                          {submitError}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-medium text-[#15191A] block mb-1">Your Full Name *</label>
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Student Innovator or Partner"
                            className="w-full px-3.5 py-2.5 bg-[#F5F2E9]/70 border border-[#15191A]/15 rounded-xl text-xs text-[#15191A] placeholder:text-[#424B4D]/60 focus:outline-none focus:border-[#65A88A] focus:bg-white transition-colors"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-medium text-[#15191A] block mb-1">Email Address *</label>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="e.g. innovator@hitam.org"
                            className="w-full px-3.5 py-2.5 bg-[#F5F2E9]/70 border border-[#15191A]/15 rounded-xl text-xs text-[#15191A] placeholder:text-[#424B4D]/60 focus:outline-none focus:border-[#65A88A] focus:bg-white transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-[#15191A] block mb-1">Topic / Category</label>
                        <select
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-[#F5F2E9]/70 border border-[#15191A]/15 rounded-xl text-xs text-[#15191A] focus:outline-none focus:border-[#65A88A] focus:bg-white transition-colors"
                        >
                          <option value="General Inquiry">General Inquiry</option>
                          <option value="Event Registration Assistance">Event Registration Assistance</option>
                          <option value="Startup Incubation / Bay Space">Startup Incubation / Bay Space</option>
                          <option value="Corporate Sponsorship & Partnerships">
                            Corporate Sponsorship &amp; Partnerships
                          </option>
                          <option value="Guest Speaker / Workshop Proposal">
                            Guest Speaker / Workshop Proposal
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-[#15191A] block mb-1">Message *</label>
                        <textarea
                          rows={5}
                          required
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Please write your detailed inquiry or proposal..."
                          className="w-full px-3.5 py-2.5 bg-[#F5F2E9]/70 border border-[#15191A]/15 rounded-xl text-xs text-[#15191A] placeholder:text-[#424B4D]/60 focus:outline-none focus:border-[#65A88A] focus:bg-white transition-colors"
                        />
                      </div>

                      <div className="pt-2 flex justify-end">
                        <MagneticButton>
                          <Button type="submit" variant="primary" size="md" isLoading={isSubmitting} className="text-xs px-6 gap-2">
                            <Send className="h-3.5 w-3.5 text-[#65A88A]" />
                            Send Official Inquiry
                          </Button>
                        </MagneticButton>
                      </div>
                    </form>
                  )}
                </Card>
              </MaskedReveal>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
