'use client';

import React, { useEffect, useState } from 'react';
import { useEvent } from '@/context/event-context';
import { api } from '@/lib/api/client';
import { BroadcastFunnel, MessageStatus, NotificationMessage } from '@/lib/api/types';
import { ShinyButton } from '@/components/ui/shiny-button';
import { useToast } from '@/components/ui/toast';
import {
  MessageSquare,
  Search,
  CheckCircle2,
  Clock,
  Eye,
  Send,
  Sparkles,
  Bot,
  RefreshCw,
  Plus,
  X,
  Phone,
  ChevronDown,
  ChevronUp,
  UserCheck,
  AlertCircle,
  Users,
} from 'lucide-react';
import { clsx } from 'clsx';

export default function NotificationLogPage() {
  const { activeEvent, activeEventId } = useEvent();
  const { showToast } = useToast();

  const [broadcasts, setBroadcasts] = useState<BroadcastFunnel[]>([]);
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedBroadcastId, setSelectedBroadcastId] = useState<string | null>(null);

  // Compose Modal State
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [composeTitle, setComposeTitle] = useState('Sangeet Ceremony & Grand Entry Timings');
  const [composePurpose, setComposePurpose] = useState('Reminding guests to arrive at the Poolside Lawn by 07:00 PM');
  const [composeText, setComposeText] = useState(
    'Namaste {{guest_name}}! Aarav & Ananya’s Sangeet Celebration starts tonight at 07:00 PM at the Poolside Lawn. Please be seated by 07:15 PM for the royal couple entry. Dress Code: Glam & Glitter.'
  );

  // 2-Way Reply Simulation Modal
  const [isSimulateModalOpen, setIsSimulateModalOpen] = useState(false);
  const [simulatePhone, setSimulatePhone] = useState('+919810012345');
  const [simulateText, setSimulateText] = useState('YES, all 4 of us will attend!');
  const [isSimulating, setIsSimulating] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [bcData, notifData] = await Promise.all([
        api.getBroadcasts(activeEventId),
        api.getNotifications(activeEventId, search),
      ]);
      setBroadcasts(bcData);
      setNotifications(notifData);
    } catch (e) {
      console.error(e);
      showToast('Failed to load communications data', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeEventId, search]);

  const handleSendReminderToNonResponders = async (broadcastId: string) => {
    try {
      const res = await api.triggerBroadcastReminder(activeEventId, broadcastId);
      showToast(`Dispatched follow-up reminders to ${res.dispatched_count} non-responders via WhatsApp!`, 'success');
      fetchData();
    } catch (e) {
      showToast('Failed to dispatch follow-up reminders', 'error');
    }
  };

  const handleSimulateReply = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSimulating(true);
    try {
      const res = await api.simulateGuestWhatsAppReply(activeEventId, simulatePhone, simulateText);
      showToast(`Auto-bot processed: ${res.action || 'RSVP updated'} for ${res.guest_name || 'Guest'}!`, 'success');
      setIsSimulateModalOpen(false);
      fetchData();
    } catch (e) {
      showToast('Failed to simulate reply', 'error');
    } finally {
      setIsSimulating(false);
    }
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(`Broadcast "${composeTitle}" queued and sent to 300 guests!`, 'success');
    setShowComposeModal(false);
  };

  return (
    <div className="space-y-6 select-none font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D97387]/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#391F38]">
              Communications & WhatsApp Broadcast Funnels
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3EF] text-[#2E6F54] text-[10px] font-extrabold uppercase border border-[#C7DFD4]">
              WhatsApp Connected
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Automated guest broadcasts, Sent ➔ Opened ➔ Responded funnels, and 2-way natural language chat bot.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsSimulateModalOpen(true)}
            className="px-3.5 py-2 rounded-2xl bg-[#FFF9F8] hover:bg-[#FCE5E2] border border-[#D97387]/30 text-xs font-bold text-[#5E3D5C] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Bot className="w-3.5 h-3.5 text-[#D97387]" />
            <span>Simulate Guest Reply</span>
          </button>

          <ShinyButton
            variant="rose"
            size="sm"
            onClick={() => setShowComposeModal(true)}
            icon={<Plus className="w-4 h-4" />}
          >
            Compose Broadcast
          </ShinyButton>
        </div>
      </div>

      {/* 🌸 SECTION 1: BROADCAST FUNNELS (Sent -> Opened -> Responded) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading font-black text-lg text-[#391F38]">
              Active Broadcasts & Response Funnels
            </h3>
            <p className="text-xs text-gray-500">
              High-priority broadcast campaigns with real-time conversion rates and non-responder follow-ups.
            </p>
          </div>
          <span className="text-xs font-bold text-[#5E3D5C] bg-[#FFF9F8] px-3 py-1 rounded-full border border-[#D97387]/30">
            {broadcasts.length} Broadcast Campaigns
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {broadcasts.map((bc) => {
            const isExpanded = selectedBroadcastId === bc.id;
            const openedPct = Math.round((bc.opened_count / bc.sent_count) * 100);
            const respondedPct = Math.round((bc.responded_count / bc.sent_count) * 100);
            const nonResponderCount = bc.sent_count - bc.responded_count;

            return (
              <div
                key={bc.id}
                className="p-6 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-4 hover:border-[#D97387]/60 transition-all"
              >
                {/* Broadcast Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-xl bg-[#EAF3EF] border border-[#C7DFD4] flex items-center justify-center text-[#2E6F54]">
                        <MessageSquare className="w-3.5 h-3.5" />
                      </span>
                      <h4 className="font-heading font-black text-base text-[#391F38]">
                        {bc.title}
                      </h4>
                      <span className="text-[10px] font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                        WhatsApp
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 font-sans">
                      {bc.purpose}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] text-gray-400 font-mono block">
                      Dispatched Oct 20 • 10:30 AM
                    </span>
                    <span className="text-xs font-black text-[#2E6F54]">
                      {respondedPct}% Responded
                    </span>
                  </div>
                </div>

                {/* 3-Step Horizontal Funnel Bar */}
                <div className="p-4 rounded-2xl bg-[#FFF9F8] border border-[#D97387]/20 space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    {/* Stage 1: Sent */}
                    <div className="p-2.5 rounded-xl bg-white border border-[#D97387]/20 shadow-2xs">
                      <span className="text-[10px] text-gray-400 uppercase font-bold block">1. Sent</span>
                      <strong className="text-sm font-heading font-black text-[#391F38]">{bc.sent_count}</strong>
                      <span className="text-[10px] text-gray-500 block font-mono">100% Guests</span>
                    </div>

                    {/* Stage 2: Opened */}
                    <div className="p-2.5 rounded-xl bg-white border border-[#D97387]/20 shadow-2xs">
                      <span className="text-[10px] text-[#7D7992] uppercase font-bold block">2. Delivered & Opened</span>
                      <strong className="text-sm font-heading font-black text-[#5E3D5C]">{bc.opened_count}</strong>
                      <span className="text-[10px] text-[#7D7992] block font-mono">{openedPct}% Delivery</span>
                    </div>

                    {/* Stage 3: Responded */}
                    <div className="p-2.5 rounded-xl bg-[#EAF3EF] border border-[#C7DFD4] shadow-2xs">
                      <span className="text-[10px] text-[#2E6F54] uppercase font-bold block">3. Responded</span>
                      <strong className="text-sm font-heading font-black text-[#2E6F54]">{bc.responded_count}</strong>
                      <span className="text-[10px] text-[#1C4D39] block font-bold font-mono">{respondedPct}% Complete</span>
                    </div>
                  </div>

                  {/* Visual Proportional Funnel Progress Bar */}
                  <div className="w-full bg-[#E5CEE3] h-3 rounded-full overflow-hidden flex shadow-inner">
                    <div
                      style={{ width: `${respondedPct}%` }}
                      className="bg-[#2E6F54] h-full transition-all duration-500"
                      title={`Responded: ${bc.responded_count}`}
                    />
                    <div
                      style={{ width: `${openedPct - respondedPct}%` }}
                      className="bg-[#D97387] h-full transition-all duration-500"
                      title={`Opened, awaiting reply: ${bc.opened_count - bc.responded_count}`}
                    />
                    <div
                      style={{ width: `${100 - openedPct}%` }}
                      className="bg-[#7D7992] h-full opacity-60 transition-all duration-500"
                      title={`Undelivered / Queued: ${bc.sent_count - bc.opened_count}`}
                    />
                  </div>
                </div>

                {/* Actions & Non-Responders Toggle */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    onClick={() => setSelectedBroadcastId(isExpanded ? null : bc.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5E3D5C] hover:text-[#391F38] px-3 py-1.5 rounded-xl bg-[#FFF9F8] border border-[#D97387]/30 transition-colors cursor-pointer"
                  >
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    <span>
                      {isExpanded ? 'Hide Non-Responders' : `View ${nonResponderCount} Non-Responders`}
                    </span>
                  </button>

                  <ShinyButton
                    variant="rose"
                    size="sm"
                    onClick={() => handleSendReminderToNonResponders(bc.id)}
                    icon={<Send className="w-3.5 h-3.5" />}
                  >
                    Send 1-Click Reminder to {nonResponderCount} Non-Responders
                  </ShinyButton>
                </div>

                {/* Non-Responders Drill-down Table */}
                {isExpanded && (
                  <div className="pt-3 border-t border-[#D97387]/15 space-y-3 animate-in fade-in duration-150">
                    <h5 className="font-heading font-bold text-xs text-[#391F38]">
                      Guest Parties Pending Response ({bc.non_responders.length} Parties Listed)
                    </h5>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-sans">
                        <thead>
                          <tr className="border-b border-[#D97387]/20 text-gray-400 uppercase font-bold text-[10px]">
                            <th className="py-2 px-3">Guest Name</th>
                            <th className="py-2 px-3">Contact</th>
                            <th className="py-2 px-3">Party Side</th>
                            <th className="py-2 px-3">Pax</th>
                            <th className="py-2 px-3 text-right">Direct Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#D97387]/10">
                          {bc.non_responders.map((guest) => (
                            <tr key={guest.id} className="hover:bg-[#FFF9F8]">
                              <td className="py-2.5 px-3 font-bold text-gray-900">{guest.name}</td>
                              <td className="py-2.5 px-3 font-mono text-gray-500">{guest.phone}</td>
                              <td className="py-2.5 px-3 text-[#5E3D5C] font-semibold">{guest.side}</td>
                              <td className="py-2.5 px-3 font-bold text-[#391F38]">{guest.pax} Guests</td>
                              <td className="py-2.5 px-3 text-right">
                                <a
                                  href={`https://wa.me/${guest.phone.replace(/\D/g, '')}?text=${encodeURIComponent(bc.preview_text.replace('{{guest_name}}', guest.name))}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2E6F54] bg-[#EAF3EF] hover:bg-[#D8EDE4] px-2.5 py-1 rounded-lg border border-[#C7DFD4]"
                                >
                                  <Send className="w-3 h-3" />
                                  <span>WhatsApp Ping</span>
                                </a>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 🌸 SECTION 2: LIVE NOTIFICATION AUDIT LOG */}
      <div className="p-6 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="font-heading font-black text-base text-[#391F38]">
              Automated Message Activity Stream
            </h4>
            <p className="text-xs text-gray-500">
              Audit log of automated OTPs, RSVP confirmations, and chauffeur dispatch pings.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search guest or message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-gray-300 text-xs bg-[#FFF9F8] focus:outline-none focus:ring-1 focus:ring-[#5E3D5C]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead>
              <tr className="border-b border-[#D97387]/20 text-gray-400 uppercase font-bold text-[10px]">
                <th className="py-2.5 px-3">Recipient</th>
                <th className="py-2.5 px-3">Channel / Purpose</th>
                <th className="py-2.5 px-3">Message Body</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Sent Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D97387]/10">
              {notifications.map((n) => (
                <tr key={n.id} className="hover:bg-[#FFF9F8]">
                  <td className="py-3 px-3">
                    <span className="font-bold text-gray-900 block">{n.guest_name || 'Guest'}</span>
                    <span className="text-[10px] font-mono text-gray-400">{n.to_phone}</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded-md bg-[#FFF2F0] text-[#5E3D5C] text-[10px] font-bold border border-[#D97387]/30 uppercase font-mono">
                      {n.purpose?.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-3 max-w-xs text-gray-600 line-clamp-2">
                    {n.rendered_body}
                  </td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2E6F54] bg-[#EAF3EF] px-2 py-0.5 rounded border border-[#C7DFD4]">
                      <CheckCircle2 className="w-3 h-3 text-[#2E6F54]" />
                      <span>{n.status}</span>
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-gray-500 text-[11px]">
                    {new Date(n.sent_at || n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 🌸 COMPOSE BROADCAST MODAL WITH LIVE WHATSAPP PREVIEW */}
      {showComposeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white rounded-3xl border border-[#D97387]/40 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 border-b border-[#D97387]/20 bg-gradient-to-r from-[#FFF9F8] via-white to-[#FCE5E2] flex items-center justify-between">
              <div>
                <h4 className="font-heading font-black text-xl text-[#391F38]">
                  Compose WhatsApp Broadcast
                </h4>
                <p className="text-xs text-gray-600">
                  Target: <strong>All 300 Invited Guests</strong> • 100% Instant WhatsApp Delivery
                </p>
              </div>
              <button onClick={() => setShowComposeModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendBroadcast} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Broadcast Title *</label>
                  <input
                    type="text"
                    required
                    value={composeTitle}
                    onChange={(e) => setComposeTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:outline-none focus:ring-1 focus:ring-[#5E3D5C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Operational Purpose</label>
                  <input
                    type="text"
                    value={composePurpose}
                    onChange={(e) => setComposePurpose(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:outline-none focus:ring-1 focus:ring-[#5E3D5C]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Broadcast Message Body *</label>
                <textarea
                  rows={4}
                  required
                  value={composeText}
                  onChange={(e) => setComposeText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:outline-none focus:ring-1 focus:ring-[#5E3D5C] font-mono text-xs"
                />
              </div>

              {/* Real-time WhatsApp Chat Bubble Preview */}
              <div className="space-y-1.5">
                <label className="font-bold text-[#5E3D5C] block">
                  Guest WhatsApp Screen Preview:
                </label>
                <div className="p-4 rounded-2xl bg-[#E5DDD5] border border-gray-300 shadow-inner flex justify-end">
                  <div className="max-w-md bg-[#DCF8C6] p-3 rounded-2xl rounded-tr-xs shadow text-gray-900 text-xs leading-relaxed space-y-1">
                    <p>{composeText.replace('{{guest_name}}', 'Rajesh Malhotra')}</p>
                    <div className="flex items-center justify-end gap-1 text-[10px] text-gray-500 font-mono">
                      <span>10:30 AM</span>
                      <CheckCircle2 className="w-3 h-3 text-sky-600" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#D97387]/20">
                <button
                  type="button"
                  onClick={() => setShowComposeModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-gray-600 font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <ShinyButton variant="rose" size="md" type="submit" icon={<Send className="w-4 h-4" />}>
                  Dispatch Broadcast to 300 Guests
                </ShinyButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🌸 SIMULATE GUEST REPLY MODAL */}
      {isSimulateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl border border-[#D97387]/40 shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#D97387]/20 pb-3">
              <div>
                <h4 className="font-heading font-black text-lg text-[#391F38]">
                  Simulate WhatsApp Reply
                </h4>
                <p className="text-xs text-gray-500">Test AI natural language parser on incoming WhatsApp replies.</p>
              </div>
              <button onClick={() => setIsSimulateModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSimulateReply} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Guest Phone Number</label>
                <input
                  type="tel"
                  required
                  value={simulatePhone}
                  onChange={(e) => setSimulatePhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-[#FFF9F8]"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Guest WhatsApp Message</label>
                <textarea
                  rows={3}
                  required
                  value={simulateText}
                  onChange={(e) => setSimulateText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-[#FFF9F8]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#D97387]/20">
                <button
                  type="button"
                  onClick={() => setIsSimulateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-gray-600 font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <ShinyButton variant="purple" size="sm" type="submit" disabled={isSimulating}>
                  {isSimulating ? 'Processing...' : 'Send Simulated Reply'}
                </ShinyButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
