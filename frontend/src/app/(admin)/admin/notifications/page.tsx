'use client';

import React, { useEffect, useState } from 'react';
import { useEvent } from '@/context/event-context';
import { api } from '@/lib/api/client';
import { MessageStatus, NotificationMessage } from '@/lib/api/types';
import { Table } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import {
  MessageSquare,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Send,
  Phone,
  Sparkles,
  ExternalLink,
  Bot,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { clsx } from 'clsx';
import { format } from 'date-fns';

export default function NotificationLogPage() {
  const { activeEvent, activeEventId } = useEvent();
  const { showToast } = useToast();

  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isTriggering, setIsTriggering] = useState(false);

  // 2-Way WhatsApp Reply Simulation Modal
  const [isSimulateModalOpen, setIsSimulateModalOpen] = useState(false);
  const [simulatePhone, setSimulatePhone] = useState('+919810012345');
  const [simulateText, setSimulateText] = useState('YES, all 4 of us will attend!');
  const [isSimulating, setIsSimulating] = useState(false);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const data = await api.getNotifications(activeEventId, search);
      setNotifications(data);
    } catch (e) {
      console.error(e);
      showToast('Failed to load notification log', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [activeEventId, search]);

  const handleTriggerBulkReminders = async () => {
    setIsTriggering(true);
    try {
      const res = await api.triggerBulkRsvpReminders(activeEventId, true);
      showToast(`Automated WhatsApp reminders dispatched to ${res.dispatched_count || res.total_targeted} guests!`, 'success');
      fetchNotifications();
    } catch (e) {
      showToast('Failed to trigger automated WhatsApp reminders', 'error');
    } finally {
      setIsTriggering(false);
    }
  };

  const handleSimulateReply = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSimulating(true);
    try {
      const res = await api.simulateGuestWhatsAppReply(activeEventId, simulatePhone, simulateText);
      showToast(`Auto-bot processed: ${res.action || 'RSVP updated'} for ${res.guest_name || 'Guest'}!`, 'success');
      setIsSimulateModalOpen(false);
      fetchNotifications();
    } catch (e) {
      showToast('Failed to simulate reply', 'error');
    } finally {
      setIsSimulating(false);
    }
  };

  const getStatusBadge = (status: MessageStatus) => {
    switch (status) {
      case MessageStatus.READ:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-800 bg-sky-50 px-2 py-0.5 rounded border border-sky-300">
            <Eye className="w-3.5 h-3.5 text-sky-600" />
            Read by Guest
          </span>
        );
      case MessageStatus.DELIVERED:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Delivered
          </span>
        );
      case MessageStatus.SENT:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-300">
            <Send className="w-3.5 h-3.5 text-amber-600" />
            Sent to WhatsApp
          </span>
        );
      case MessageStatus.FAILED:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-800 bg-rose-50 px-2 py-0.5 rounded border border-rose-300">
            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
            Failed
          </span>
        );
      case MessageStatus.QUEUED:
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
            <Clock className="w-3.5 h-3.5 text-gray-500" />
            Queued
          </span>
        );
    }
  };

  const columns = [
    {
      key: 'recipient',
      header: 'Guest / Recipient',
      render: (n: NotificationMessage) => (
        <div>
          <span className="font-bold text-gray-900 block">{n.guest_name || 'Guest'}</span>
          <span className="font-mono text-xs text-gray-500 flex items-center gap-1">
            <Phone className="w-3 h-3 text-gray-400" />
            {n.to_phone}
          </span>
        </div>
      ),
    },
    {
      key: 'template',
      header: 'Template / Purpose',
      render: (n: NotificationMessage) => (
        <div>
          <span className="font-mono text-xs font-semibold text-brand-burgundy-900 bg-brand-burgundy-50 px-2 py-0.5 rounded">
            {n.template_name || 'whatsapp_dispatch_v2'}
          </span>
          <span className="text-[11px] text-gray-500 block mt-0.5 capitalize">
            {n.purpose?.replace(/_/g, ' ') || 'Notification'}
          </span>
        </div>
      ),
    },
    {
      key: 'rendered_body',
      header: 'Message Content Preview',
      className: 'max-w-md',
      render: (n: NotificationMessage) => (
        <p className="text-xs text-gray-700 truncate max-w-sm" title={(n.rendered_body || n.body) ?? undefined}>
          {n.rendered_body || n.body || '—'}
        </p>
      ),
    },
    {
      key: 'created_at',
      header: 'Timestamp',
      render: (n: NotificationMessage) => (
        <div className="text-xs text-gray-700">
          <span className="block font-medium">
            {n.created_at ? format(new Date(n.created_at), 'MMM d, yyyy') : 'Today'}
          </span>
          <span className="text-[11px] text-gray-400">
            {n.created_at ? format(new Date(n.created_at), 'h:mm a') : 'Now'}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Delivery Status',
      render: (n: NotificationMessage) => getStatusBadge(n.status),
    },
    {
      key: 'actions',
      header: 'Direct Chat',
      render: (n: NotificationMessage) => {
        const url = api.getDirectWhatsAppUrl(n.to_phone || '', n.rendered_body || n.body || 'Namaste!');
        return (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            title="Open Direct in WhatsApp Web/App"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-300 transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
            <span>Open WhatsApp</span>
            <ExternalLink className="w-3 h-3 opacity-60" />
          </a>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black font-heading text-brand-burgundy-950 tracking-tight">
            WhatsApp Automation & Delivery Log
          </h2>
          <p className="text-xs text-gray-600 mt-0.5">
            Real-time delivery verification, automated reminders, and two-way guest reply processing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="gold"
            size="sm"
            isLoading={isTriggering}
            onClick={handleTriggerBulkReminders}
            leftIcon={<Zap className="w-4 h-4 text-brand-burgundy-900" />}
          >
            Trigger Auto RSVP Reminders
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsSimulateModalOpen(true)}
            leftIcon={<Bot className="w-4 h-4 text-emerald-700" />}
          >
            Test 2-Way Reply Bot
          </Button>
        </div>
      </div>

      {/* Provider Status Pill Card */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-900 via-brand-burgundy-950 to-brand-burgundy-900 text-white shadow-luxury flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <h3 className="font-heading font-bold text-sm text-white">
                Live WhatsApp Cloud API & Webhook Automation Active
              </h3>
            </div>
            <p className="text-xs text-gray-300 mt-0.5">
              Automated triggers: RSVP Reminders • Room Key SMS/WhatsApp • Pickup Chauffeur Alerts • Inbound NLP confirmation
            </p>
          </div>
        </div>

        <button
          onClick={fetchNotifications}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs text-white font-medium self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Feed</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="p-4 rounded-2xl bg-white border border-brand-gold-200/80 shadow-xs flex items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by recipient name, phone, or template..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-burgundy-600"
          />
        </div>

        <span className="text-xs text-gray-500 font-semibold hidden sm:block">
          Showing {notifications.length} logged messages
        </span>
      </div>

      {/* Table */}
      <Table
        columns={columns}
        data={notifications}
        keyExtractor={n => n.id}
        isLoading={isLoading}
        emptyMessage="No WhatsApp notifications found matching search."
      />

      {/* Simulate 2-Way Guest WhatsApp Reply Modal */}
      <Modal
        isOpen={isSimulateModalOpen}
        onClose={() => setIsSimulateModalOpen(false)}
        title="Test 2-Way WhatsApp Reply Automation"
        subtitle="Simulate an incoming message from a guest on WhatsApp to test auto-RSVP parsing."
        maxWidth="md"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setIsSimulateModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="gold"
              size="sm"
              isLoading={isSimulating}
              onClick={handleSimulateReply}
              leftIcon={<Send className="w-3.5 h-3.5" />}
            >
              Simulate Inbound Message
            </Button>
          </>
        }
      >
        <form onSubmit={handleSimulateReply} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
              Guest Phone Number
            </label>
            <select
              value={simulatePhone}
              onChange={e => setSimulatePhone(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-brand-burgundy-600 bg-white"
            >
              <option value="+919810012345">Rajesh Malhotra (+91 98100 12345)</option>
              <option value="+919820098765">Harsh Singhania (+91 98200 98765)</option>
              <option value="+919711223344">Col. Ajay Verma (+91 97112 23344)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
              Incoming WhatsApp Message Text
            </label>
            <textarea
              rows={3}
              required
              value={simulateText}
              onChange={e => setSimulateText(e.target.value)}
              placeholder="e.g. YES, 4 of us are attending! or NO, unfortunately we cannot make it"
              className="w-full p-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-brand-burgundy-600 font-sans"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSimulateText('YES, all 4 of us will attend!')}
              className="text-[10px] font-bold px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200"
            >
              Preset: "YES, 4 of us attending"
            </button>
            <button
              type="button"
              onClick={() => setSimulateText('NO, unfortunately we cannot make it')}
              className="text-[10px] font-bold px-2.5 py-1 rounded bg-rose-50 text-rose-800 border border-rose-200"
            >
              Preset: "NO, cannot attend"
            </button>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <span className="font-bold block mb-0.5">Automated NLP Engine:</span>
            The webhook processor will detect the guest, parse their affirmative/declined response, automatically update their RSVP status in the PostgreSQL database, and send back a personalized confirmation.
          </div>
        </form>
      </Modal>
    </div>
  );
}
