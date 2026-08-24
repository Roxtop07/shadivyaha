'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useEvent } from '@/context/event-context';
import { api, exportGuestsToExcel, parseExcelFile } from '@/lib/api/client';
import { Guest, NotificationPurpose, RsvpStatus, TransportMode } from '@/lib/api/types';
import { Table } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { StatusPill } from '@/components/ui/status-pill';
import { Drawer } from '@/components/ui/drawer';
import { Modal } from '@/components/ui/modal';
import { EmptyState } from '@/components/ui/empty-state';
import { useToast } from '@/components/ui/toast';
import {
  Search,
  Filter,
  Download,
  Upload,
  MessageSquare,
  Sparkles,
  Phone,
  Mail,
  User,
  Users,
  Car,
  Hotel,
  CalendarCheck,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Send,
  ArrowRight,
  ShieldCheck,
  Plus,
  UserPlus,
} from 'lucide-react';
import { clsx } from 'clsx';

const defaultAddForm = {
  full_name: '',
  phone: '',
  pax: 2,
  side: 'Groom Side',
  is_vip: false,
  city: 'New Delhi',
  elders_count: 0,
  children_count: 0,
  dietary_preference: '',
  preferences: '',
  luggage_details: '',
  arrival_date: '2026-08-22',
  arrival_time: '12:00 PM',
  mode: 'flight',
  carrier: '',
  service_number: '',
  drive_arrangement: 'company_pickup',
};

export default function GuestMasterPage() {
  const { activeEvent, activeEventId } = useEvent();
  const { showToast } = useToast();

  const [guests, setGuests] = useState<Guest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sideFilter, setSideFilter] = useState('ALL');
  const [rsvpFilter, setRsvpFilter] = useState('ALL');
  const [vipFilter, setVipFilter] = useState('ALL');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Sorting
  const [sortKey, setSortKey] = useState<string>('full_name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Manual Add Guest Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSavingGuest, setIsSavingGuest] = useState(false);
  const [addForm, setAddForm] = useState(defaultAddForm);

  // Guest Detail Drawer State
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Guest>>({});
  const [activeDrawerTab, setActiveDrawerTab] = useState<'profile' | 'rsvp' | 'travel' | 'messages'>('profile');

  // Excel Import Modal Wizard State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [parsedHeaders, setParsedHeaders] = useState<string[]>([]);
  const [parsedRows, setParsedRows] = useState<Array<Record<string, any>>>([]);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({});
  const [isImporting, setIsImporting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.full_name.trim()) {
      showToast('Guest party name is required', 'error');
      return;
    }
    if (!addForm.phone.trim()) {
      showToast('Contact phone number is required', 'error');
      return;
    }
    setIsSavingGuest(true);
    try {
      const created = await api.createGuest(activeEventId, addForm);
      showToast(`Added ${created.full_name} (${created.pax} Pax) to guest master!`, 'success');
      setIsAddModalOpen(false);
      setAddForm(defaultAddForm);
      fetchGuests();
    } catch (err) {
      console.error('Failed to create guest', err);
      showToast('Failed to create guest record', 'error');
    } finally {
      setIsSavingGuest(false);
    }
  };

  const fetchGuests = async () => {
    setIsLoading(true);
    try {
      const data = await api.getGuests(activeEventId, search, {
        side: sideFilter,
        rsvp: rsvpFilter,
        vip: vipFilter === 'true' ? 'true' : '',
      });
      setGuests(data);
    } catch (e) {
      console.error('Error fetching guests', e);
      showToast('Failed to load guest list', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGuests();
  }, [activeEventId, search, sideFilter, rsvpFilter, vipFilter]);

  // Sorting Handler
  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const sortedGuests = [...guests].sort((a, b) => {
    let aVal: any = (a as any)[sortKey];
    let bVal: any = (b as any)[sortKey];

    if (sortKey === 'arrival_date') {
      aVal = a.primary_arrival_trip?.travel_date || '';
      bVal = b.primary_arrival_trip?.travel_date || '';
    } else if (sortKey === 'mode') {
      aVal = a.primary_arrival_trip?.mode || '';
      bVal = b.primary_arrival_trip?.mode || '';
    } else if (sortKey === 'origin_city') {
      aVal = a.primary_arrival_trip?.origin_city || a.city || '';
      bVal = b.primary_arrival_trip?.origin_city || b.city || '';
    }

    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  // Row selection
  const handleSelectRow = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleSelectAll = () => {
    if (selectedIds.size === guests.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(guests.map(g => g.id)));
    }
  };

  // Open Drawer
  const handleRowClick = (guest: Guest) => {
    setSelectedGuest(guest);
    setEditForm({
      pax: guest.pax,
      elders_count: guest.elders_count,
      children_count: guest.children_count,
      side: guest.side,
      is_vip: guest.is_vip,
      dietary_preference: guest.dietary_preference || '',
      preferences: guest.preferences || '',
      luggage_details: guest.luggage_details || '',
      vip_notes: guest.vip_notes || '',
    });
    setIsEditing(false);
    setActiveDrawerTab('profile');
    setIsDrawerOpen(true);
  };

  // Save guest edits
  const handleSaveGuestEdits = async () => {
    if (!selectedGuest) return;
    try {
      const updated = await api.updateGuest(activeEventId, selectedGuest.id, editForm);
      setSelectedGuest(updated);
      setIsEditing(false);
      fetchGuests();
      showToast('Guest profile updated successfully!', 'success');
    } catch (e) {
      showToast('Failed to update guest', 'error');
    }
  };

  // Send single WhatsApp reminder
  const handleSendReminder = async (guestId: string) => {
    try {
      await api.sendWhatsAppReminder(activeEventId, guestId, NotificationPurpose.RSVP_REMINDER);
      showToast('WhatsApp RSVP reminder dispatched successfully!', 'success');
    } catch (e) {
      showToast('Failed to dispatch WhatsApp message', 'error');
    }
  };

  // Bulk Send Reminder
  const handleBulkRemind = async () => {
    if (selectedIds.size === 0) return;
    for (const id of Array.from(selectedIds)) {
      await api.sendWhatsAppReminder(activeEventId, id, NotificationPurpose.RSVP_REMINDER);
    }
    showToast(`Dispatched WhatsApp reminders to ${selectedIds.size} selected guests!`, 'success');
  };

  // Export to Excel
  // Export to Excel
  const handleExportExcel = () => {
    const listToExport = selectedIds.size > 0
      ? guests.filter(g => selectedIds.has(g.id))
      : guests;

    exportGuestsToExcel(listToExport, `${activeEvent?.code || 'Wedding'}_Guest_Master_Export.xlsx`);
    showToast(`Exported ${listToExport.length} guest records to Excel!`, 'success');
  };

  // Download Sample Excel Template
  const handleDownloadSampleTemplate = () => {
    const sampleRows: Guest[] = [
      {
        id: 'sample-1',
        event_id: activeEventId,
        full_name: 'Rajesh & Sunita Malhotra',
        pax: 4,
        phone: '+91 98100 12345',
        elders_count: 2,
        children_count: 0,
        infants_count: 0,
        side: 'Groom Side',
        is_vip: true,
        city: 'New Delhi',
        country: 'IN',
        needs_accommodation: true,
        needs_pickup: true,
        overall_rsvp_status: RsvpStatus.ATTENDING,
        portal_enabled: true,
        preferences: 'Prefer 2 interconnected rooms if possible',
        luggage_details: '4 large suitcases',
        primary_arrival_trip: {
          id: 'trip-s1',
          guest_id: 'sample-1',
          direction: 0 as any,
          travel_date: '2026-08-22',
          scheduled_time_text: '11:30 AM',
          mode: TransportMode.FLIGHT,
          carrier: 'IndiGo',
          service_number: '6E-2134',
          origin_city: 'New Delhi',
          drive_arrangement: 'company_pickup' as any,
          pax_travelling: 4,
          self_reported: false,
          is_confirmed: true,
        },
        rsvps: [],
        members: [],
      },
      {
        id: 'sample-2',
        event_id: activeEventId,
        full_name: 'Vikram & Radhika Oberoi',
        pax: 2,
        phone: '+91 98200 88776',
        elders_count: 0,
        children_count: 0,
        infants_count: 0,
        side: 'Bride Side',
        is_vip: false,
        city: 'Mumbai',
        country: 'IN',
        needs_accommodation: true,
        needs_pickup: true,
        overall_rsvp_status: RsvpStatus.PENDING,
        portal_enabled: true,
        preferences: 'Vegetarian meal preference',
        luggage_details: '2 check-in bags',
        primary_arrival_trip: {
          id: 'trip-s2',
          guest_id: 'sample-2',
          direction: 0 as any,
          travel_date: '2026-08-22',
          scheduled_time_text: '02:15 PM',
          mode: TransportMode.TRAIN,
          carrier: 'Vande Bharat',
          service_number: '20901',
          origin_city: 'Mumbai',
          drive_arrangement: 'company_pickup' as any,
          pax_travelling: 2,
          self_reported: false,
          is_confirmed: false,
        },
        rsvps: [],
        members: [],
      },
    ];

    exportGuestsToExcel(sampleRows, 'Wedding_Guest_Import_Template.xlsx');
    showToast('Downloaded sample Excel template!', 'success');
  };

  // Process Excel / CSV File
  const processFile = async (file: File) => {
    setImportFile(file);
    try {
      const { headers, rows } = await parseExcelFile(file);
      if (headers.length === 0 || rows.length === 0) {
        showToast('The selected file appears to be empty', 'error');
        return;
      }

      setParsedHeaders(headers);
      setParsedRows(rows);

      // Auto map matching columns
      const initialMap: Record<string, string> = {};
      headers.forEach(h => {
        const lower = h.toLowerCase().trim();
        if (lower.includes('name') || lower.includes('guest')) initialMap[h] = 'full_name';
        else if (lower.includes('pax') || lower.includes('headcount') || lower.includes('count') || lower.includes('guests')) initialMap[h] = 'pax';
        else if (lower.includes('phone') || lower.includes('contact') || lower.includes('mobile') || lower.includes('no.')) initialMap[h] = 'phone';
        else if (lower.includes('date') || lower.includes('arrival')) initialMap[h] = 'arrival_date';
        else if (lower.includes('time')) initialMap[h] = 'arrival_time';
        else if (lower.includes('mode') || lower.includes('transport') || lower.includes('flight') || lower.includes('train')) initialMap[h] = 'mode';
        else if (lower.includes('from') || lower.includes('city') || lower.includes('origin')) initialMap[h] = 'origin_city';
        else if (lower.includes('side')) initialMap[h] = 'side';
        else if (lower.includes('vip')) initialMap[h] = 'is_vip';
        else if (lower.includes('elder')) initialMap[h] = 'elders_count';
        else if (lower.includes('child')) initialMap[h] = 'children_count';
        else if (lower.includes('luggage') || lower.includes('bag')) initialMap[h] = 'luggage_details';
        else if (lower.includes('pref') || lower.includes('note') || lower.includes('diet')) initialMap[h] = 'preferences';
        else initialMap[h] = 'ignore';
      });
      setColumnMapping(initialMap);
      showToast(`Loaded ${rows.length} guest rows from ${file.name}`, 'success');
    } catch (err) {
      console.error('Error reading spreadsheet file', err);
      showToast('Error reading spreadsheet file. Please check file format.', 'error');
    }
  };

  // Excel File Selected for Import
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processFile(file);
    }
    // Reset file input so same file can be re-selected if needed
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Drag & Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processFile(file);
    }
  };

  // Commit Excel Import
  const handleCommitImport = async () => {
    if (parsedRows.length === 0) return;
    setIsImporting(true);

    try {
      // Transform rows using user-confirmed column mapping
      const mappedRows = parsedRows.map(row => {
        const transformed: Record<string, any> = {};
        Object.entries(columnMapping).forEach(([sourceCol, targetKey]) => {
          if (targetKey && targetKey !== 'ignore') {
            transformed[targetKey] = row[sourceCol];
          }
        });
        return transformed;
      });

      const res = await api.importGuests(activeEventId, mappedRows);
      showToast(`Successfully imported ${res.imported} guests!`, 'success');
      setIsImportModalOpen(false);
      setImportFile(null);
      setParsedRows([]);
      setParsedHeaders([]);
      fetchGuests();
    } catch (e) {
      console.error('Import error', e);
      showToast('Failed to import spreadsheet rows', 'error');
    } finally {
      setIsImporting(false);
    }
  };

  // Target schema options for column mapping
  const targetSchemaFields = [
    { key: 'ignore', label: '— Ignore column —' },
    { key: 'full_name', label: 'Guest Name (Required)' },
    { key: 'pax', label: 'Pax / Group Count' },
    { key: 'phone', label: 'Contact Phone No. (Required)' },
    { key: 'arrival_date', label: 'Arrival Date' },
    { key: 'arrival_time', label: 'Arrival Time' },
    { key: 'mode', label: 'Mode of Transport (Flight/Train/Car/Cab)' },
    { key: 'origin_city', label: 'Travelling From' },
    { key: 'side', label: 'Side (Bride/Groom)' },
    { key: 'is_vip', label: 'VIP Flag' },
    { key: 'elders_count', label: 'Elders Count' },
    { key: 'children_count', label: 'Children Count' },
    { key: 'luggage_details', label: 'Luggage Details' },
    { key: 'preferences', label: 'Preferences / Special Notes' },
  ];

  // Table Column Definitions
  const columns = [
    {
      key: 'full_name',
      header: 'Guest Name & Party',
      sortable: true,
      render: (g: Guest) => (
        <div className="flex items-center gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-gray-900">{g.full_name}</span>
              {g.is_vip && <StatusPill type="vip" size="sm" />}
            </div>
            {g.group_name && (
              <span className="text-[11px] text-gray-500 block">
                {g.group_name}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'pax',
      header: 'Pax',
      sortable: true,
      render: (g: Guest) => (
        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-gray-100 font-bold text-gray-800 text-xs">
          {g.pax}
        </span>
      ),
    },
    {
      key: 'phone',
      header: 'Contact No.',
      sortable: true,
      render: (g: Guest) => (
        <span className="font-mono text-xs text-gray-700">{g.phone}</span>
      ),
    },
    {
      key: 'arrival_date',
      header: 'Arrival Date',
      sortable: true,
      render: (g: Guest) => (
        <span className="text-xs text-gray-800">
          {g.primary_arrival_trip?.travel_date || '—'}
        </span>
      ),
    },
    {
      key: 'mode',
      header: 'Transport',
      sortable: true,
      render: (g: Guest) => {
        const mode = g.primary_arrival_trip?.mode;
        const flightTrain = g.primary_arrival_trip?.service_number;
        return (
          <div>
            <span className="text-xs font-semibold capitalize text-brand-burgundy-900 block">
              {mode || '—'}
            </span>
            {flightTrain && (
              <span className="text-[11px] text-gray-500 font-mono">
                {flightTrain}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'origin_city',
      header: 'From',
      sortable: true,
      render: (g: Guest) => (
        <span className="text-xs text-gray-700">
          {g.primary_arrival_trip?.origin_city || g.city || '—'}
        </span>
      ),
    },
    {
      key: 'arrival_time',
      header: 'Arrival Time',
      render: (g: Guest) => (
        <span className="text-xs text-gray-800 font-medium">
          {g.primary_arrival_trip?.scheduled_time_text || '—'}
        </span>
      ),
    },
    {
      key: 'overall_rsvp_status',
      header: 'RSVP Status',
      sortable: true,
      render: (g: Guest) => (
        <StatusPill type="rsvp" status={g.overall_rsvp_status} size="sm" />
      ),
    },
    {
      key: 'room',
      header: 'Room',
      render: (g: Guest) => (
        g.assigned_room_number ? (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            <Hotel className="w-3 h-3 text-emerald-600" />
            {g.assigned_room_number}
          </span>
        ) : (
          <span className="text-xs text-gray-400 italic">Unassigned</span>
        )
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Title & Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black font-heading text-brand-burgundy-950 tracking-tight">
            Guest Master Table
          </h2>
          <p className="text-xs text-gray-600 mt-0.5">
            Central directory for headcounts, logistics legs, VIP tagging, and WhatsApp communication.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <Button
            variant="gold"
            size="sm"
            onClick={() => {
              setAddForm(defaultAddForm);
              setIsAddModalOpen(true);
            }}
            leftIcon={<UserPlus className="w-4 h-4 text-brand-burgundy-900" />}
          >
            Add Guest
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsImportModalOpen(true)}
            leftIcon={<Upload className="w-4 h-4 text-brand-burgundy-700" />}
          >
            Import Guests
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportExcel}
            leftIcon={<Download className="w-4 h-4 text-brand-gold-700" />}
          >
            Export Excel
          </Button>

          {selectedIds.size > 0 && (
            <Button
              variant="gold"
              size="sm"
              onClick={handleBulkRemind}
              leftIcon={<MessageSquare className="w-4 h-4" />}
            >
              Remind {selectedIds.size} Selected
            </Button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-brand-gold-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search guest, phone, city, group..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-burgundy-600 focus:border-brand-burgundy-600"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center flex-wrap gap-2.5 w-full md:w-auto">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 font-semibold">
            <Filter className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </div>

          <select
            value={sideFilter}
            onChange={e => setSideFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-brand-burgundy-600"
          >
            <option value="ALL">All Sides</option>
            <option value="Bride Side">Bride Side</option>
            <option value="Groom Side">Groom Side</option>
          </select>

          <select
            value={rsvpFilter}
            onChange={e => setRsvpFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-brand-burgundy-600"
          >
            <option value="ALL">All RSVP Statuses</option>
            <option value={RsvpStatus.ATTENDING}>Attending</option>
            <option value={RsvpStatus.PENDING}>Pending</option>
            <option value={RsvpStatus.DECLINED}>Declined</option>
          </select>

          <select
            value={vipFilter}
            onChange={e => setVipFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-brand-burgundy-600"
          >
            <option value="ALL">All Guests</option>
            <option value="true">VIP Guests Only</option>
          </select>
        </div>
      </div>

      {/* Guest Table */}
      <Table
        columns={columns}
        data={sortedGuests}
        keyExtractor={g => g.id}
        selectedIds={selectedIds}
        onSelectRow={handleSelectRow}
        onSelectAll={handleSelectAll}
        onRowClick={handleRowClick}
        sortKey={sortKey}
        sortDirection={sortDirection}
        onSort={handleSort}
        isLoading={isLoading}
        emptyMessage="No guest records matched your filters. Try adjusting search or import guests."
      />

      {/* =========================================================================
          GUEST DETAIL DRAWER
          ========================================================================= */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={selectedGuest?.full_name || 'Guest Profile'}
        subtitle={`Contact: ${selectedGuest?.phone} • ${selectedGuest?.side || 'Groom Side'}`}
        width="lg"
        footer={
          isEditing ? (
            <>
              <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleSaveGuestEdits}>
                Save Changes
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => selectedGuest && handleSendReminder(selectedGuest.id)}
                leftIcon={<MessageSquare className="w-4 h-4 text-brand-burgundy-600" />}
              >
                Send WhatsApp Reminder
              </Button>
              <Button variant="primary" size="sm" onClick={() => setIsEditing(true)}>
                Edit Details
              </Button>
            </>
          )
        }
      >
        {selectedGuest && (
          <div className="space-y-6">
            {/* Drawer Tabs */}
            <div className="flex border-b border-gray-200 space-x-4 text-xs font-bold">
              {[
                { key: 'profile', label: 'Overview & Party' },
                { key: 'rsvp', label: 'RSVP Breakdown' },
                { key: 'travel', label: 'Travel Leg' },
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveDrawerTab(tab.key as any)}
                  className={clsx(
                    'pb-2.5 transition-colors cursor-pointer border-b-2 font-heading tracking-wide',
                    activeDrawerTab === tab.key
                      ? 'border-brand-burgundy-700 text-brand-burgundy-900'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab: Profile */}
            {activeDrawerTab === 'profile' && (
              <div className="space-y-4">
                {isEditing ? (
                  <div className="space-y-3.5 bg-white p-4 rounded-xl border border-gray-200 text-xs">
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="font-bold text-gray-700 block mb-1">Pax Count</label>
                        <input
                          type="number"
                          value={editForm.pax || 1}
                          onChange={e => setEditForm({ ...editForm, pax: Number(e.target.value) })}
                          className="w-full p-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-gray-700 block mb-1">Elders Count</label>
                        <input
                          type="number"
                          value={editForm.elders_count || 0}
                          onChange={e => setEditForm({ ...editForm, elders_count: Number(e.target.value) })}
                          className="w-full p-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-gray-700 block mb-1">Children Count</label>
                        <input
                          type="number"
                          value={editForm.children_count || 0}
                          onChange={e => setEditForm({ ...editForm, children_count: Number(e.target.value) })}
                          className="w-full p-2 border rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-gray-700 block mb-1">Side</label>
                      <select
                        value={editForm.side || 'Groom Side'}
                        onChange={e => setEditForm({ ...editForm, side: e.target.value })}
                        className="w-full p-2 border rounded-lg"
                      >
                        <option value="Groom Side">Groom Side</option>
                        <option value="Bride Side">Bride Side</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <input
                        type="checkbox"
                        id="vip-check"
                        checked={editForm.is_vip}
                        onChange={e => setEditForm({ ...editForm, is_vip: e.target.checked })}
                        className="w-4 h-4 text-brand-burgundy-700 rounded"
                      />
                      <label htmlFor="vip-check" className="font-bold text-gray-800">
                        Mark as VIP Guest
                      </label>
                    </div>

                    <div>
                      <label className="font-bold text-gray-700 block mb-1">Dietary Preferences</label>
                      <input
                        type="text"
                        value={editForm.dietary_preference || ''}
                        onChange={e => setEditForm({ ...editForm, dietary_preference: e.target.value })}
                        placeholder="e.g. Jain food, strict vegetarian"
                        className="w-full p-2 border rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-gray-700 block mb-1">Hospitality Notes & Preferences</label>
                      <textarea
                        rows={2}
                        value={editForm.preferences || ''}
                        onChange={e => setEditForm({ ...editForm, preferences: e.target.value })}
                        className="w-full p-2 border rounded-lg"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Status & VIP Banner */}
                    <div className="p-4 rounded-xl bg-white border border-brand-gold-200/80 shadow-2xs flex items-center justify-between">
                      <div>
                        <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block">
                          Overall Attendance
                        </span>
                        <div className="mt-1">
                          <StatusPill type="rsvp" status={selectedGuest.overall_rsvp_status} />
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block">
                          Total Pax
                        </span>
                        <span className="text-xl font-bold text-brand-burgundy-950 font-heading">
                          {selectedGuest.pax} Guests
                        </span>
                      </div>
                    </div>

                    {/* Contact Details */}
                    <div className="p-4 rounded-xl bg-white border border-gray-200 space-y-2.5 text-xs text-gray-700">
                      <h4 className="font-bold font-heading text-brand-burgundy-900 uppercase tracking-wider text-[11px]">
                        Primary Contact Details
                      </h4>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        <span className="font-mono">{selectedGuest.phone}</span>
                      </div>
                      {selectedGuest.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-gray-400" />
                          <span>{selectedGuest.email}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-gray-400" />
                        <span>Party Breakdown: {selectedGuest.pax - selectedGuest.elders_count - selectedGuest.children_count} Adults, {selectedGuest.elders_count} Elders, {selectedGuest.children_count} Children</span>
                      </div>

                      <div className="pt-2 border-t flex items-center gap-2">
                        <a
                          href={api.getDirectWhatsAppUrl(
                            selectedGuest.phone,
                            `Namaste ${selectedGuest.full_name} ji! Reaching out from the wedding hospitality team for Aarav & Ananya's wedding. Your portal is accessible here: https://shaddivivah.app/portal/home`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>Chat on WhatsApp</span>
                        </a>

                        <Button
                          variant="gold"
                          size="sm"
                          onClick={() => handleSendReminder(selectedGuest.id)}
                          leftIcon={<Send className="w-3.5 h-3.5" />}
                        >
                          Send Auto RSVP
                        </Button>
                      </div>
                    </div>

                    {/* Room & Hospitality */}
                    <div className="p-4 rounded-xl bg-white border border-gray-200 space-y-2 text-xs text-gray-700">
                      <h4 className="font-bold font-heading text-brand-burgundy-900 uppercase tracking-wider text-[11px]">
                        Allocated Room
                      </h4>
                      <p>
                        {selectedGuest.assigned_room_number ? (
                          <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            Room {selectedGuest.assigned_room_number} ({selectedGuest.assigned_hotel_name})
                          </span>
                        ) : (
                          <span className="text-gray-400 italic">No room assigned yet</span>
                        )}
                      </p>
                    </div>

                    {/* Dietary & Notes */}
                    {selectedGuest.dietary_preference && (
                      <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900">
                        <span className="font-bold block mb-0.5">Dietary Requirement:</span>
                        {selectedGuest.dietary_preference}
                      </div>
                    )}

                    {selectedGuest.preferences && (
                      <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900">
                        <span className="font-bold block mb-0.5">Special Preferences:</span>
                        {selectedGuest.preferences}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Tab: RSVP Breakdown */}
            {activeDrawerTab === 'rsvp' && (
              <div className="space-y-3">
                <p className="text-xs text-gray-500 font-semibold">
                  Ceremony-wise confirmed headcount for this party:
                </p>
                {activeEvent?.functions.map(fn => {
                  const rsvp = selectedGuest.rsvps.find(r => r.function_id === fn.id);
                  const status = rsvp?.status || RsvpStatus.PENDING;
                  return (
                    <div
                      key={fn.id}
                      className="p-3.5 rounded-xl bg-white border border-gray-200 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-xs text-gray-900 font-heading">
                          {fn.name}
                        </p>
                        <p className="text-[11px] text-gray-500">
                          {fn.function_date} • {fn.venue_note || 'Palace Lawns'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {status === RsvpStatus.ATTENDING && (
                          <span className="text-xs font-bold text-emerald-800">
                            {rsvp?.confirmed_pax || selectedGuest.pax} Pax
                          </span>
                        )}
                        <StatusPill type="rsvp" status={status} size="sm" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tab: Travel Leg */}
            {activeDrawerTab === 'travel' && (
              <div className="space-y-4">
                {selectedGuest.primary_arrival_trip ? (
                  <div className="p-4 rounded-xl bg-white border border-gray-200 space-y-3 text-xs">
                    <div className="flex items-center justify-between border-b pb-2">
                      <span className="font-bold text-brand-burgundy-900 uppercase">
                        Arrival Leg
                      </span>
                      <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        {selectedGuest.primary_arrival_trip.is_confirmed ? 'Confirmed' : 'Draft'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">Date</span>
                        <span className="font-bold text-gray-900">{selectedGuest.primary_arrival_trip.travel_date || '—'}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">Time</span>
                        <span className="font-bold text-gray-900">{selectedGuest.primary_arrival_trip.scheduled_time_text || '—'}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">Transport Mode</span>
                        <span className="font-bold text-gray-900 capitalize">{selectedGuest.primary_arrival_trip.mode}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">Carrier / Service #</span>
                        <span className="font-mono font-bold text-gray-900">{selectedGuest.primary_arrival_trip.service_number || '—'}</span>
                      </div>
                    </div>

                    {selectedGuest.primary_arrival_trip.terminal && (
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">Terminal / Platform</span>
                        <span className="font-semibold text-gray-800">{selectedGuest.primary_arrival_trip.terminal}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <EmptyState
                    title="No Travel Details Submitted"
                    description="Guest has not yet entered flight/train details in the guest portal."
                  />
                )}
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* =========================================================================
          EXCEL IMPORT WIZARD MODAL (Column Mapping Preview)
          ========================================================================= */}
      <Modal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        title="Import Guests from Excel / CSV"
        subtitle="Upload your client's travel spreadsheet and verify column mappings before importing."
        maxWidth="3xl"
        footer={
          parsedRows.length > 0 ? (
            <>
              <Button variant="outline" size="sm" onClick={() => setParsedRows([])}>
                Back to File Select
              </Button>
              <Button
                variant="gold"
                size="sm"
                isLoading={isImporting}
                onClick={handleCommitImport}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Commit Import ({parsedRows.length} Guests)
              </Button>
            </>
          ) : null
        }
      >
        {parsedRows.length === 0 ? (
          <div className="space-y-4">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={clsx(
                'p-8 border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all flex flex-col items-center justify-center',
                isDragging
                  ? 'border-brand-burgundy-600 bg-brand-burgundy-50 scale-[1.01]'
                  : 'border-brand-gold-300 bg-brand-ivory-50 hover:bg-brand-gold-50/50 hover:border-brand-gold-400'
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileChange}
                className="hidden"
              />
              <FileSpreadsheet className="w-12 h-12 text-brand-gold-600 mb-3" />
              <h4 className="text-base font-bold text-brand-burgundy-950 font-heading">
                Drag & Drop Spreadsheet File Here
              </h4>
              <p className="text-xs text-gray-500 max-w-sm mt-1 mb-4">
                Supports Excel (.xlsx, .xls) and CSV (.csv). Automatic column mapping with live preview.
              </p>

              <div className="flex items-center gap-3" onClick={e => e.stopPropagation()}>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => fileInputRef.current?.click()}
                  leftIcon={<Upload className="w-4 h-4" />}
                >
                  Browse Spreadsheet File
                </Button>

                <Button
                  variant="outline"
                  size="md"
                  onClick={handleDownloadSampleTemplate}
                  leftIcon={<Download className="w-4 h-4" />}
                >
                  Download Sample Template
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-3.5 rounded-xl bg-brand-gold-50 border border-brand-gold-300 text-xs text-brand-gold-900 flex items-center justify-between">
              <span className="font-semibold">
                Found {parsedRows.length} rows and {parsedHeaders.length} columns in spreadsheet.
              </span>
              <span className="font-mono text-[11px] text-gray-600">
                {importFile?.name}
              </span>
            </div>

            {/* Column Mapping Grid */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 font-heading">
                Column Mapping (Spreadsheet Header → Platform Field)
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto p-1">
                {parsedHeaders.map(header => (
                  <div
                    key={header}
                    className="p-3 rounded-xl bg-white border border-gray-200 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="font-bold text-gray-800 truncate max-w-[150px]">
                      {header}
                    </span>
                    <select
                      value={columnMapping[header] || 'ignore'}
                      onChange={e =>
                        setColumnMapping({ ...columnMapping, [header]: e.target.value })
                      }
                      className="p-1.5 rounded-lg border border-gray-300 bg-gray-50 text-xs font-medium focus:ring-1 focus:ring-brand-burgundy-600"
                    >
                      {targetSchemaFields.map(field => (
                        <option key={field.key} value={field.key}>
                          {field.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* Sample Data Preview */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 font-heading">
                Sample Rows Preview (First 3 Rows)
              </h4>
              <div className="overflow-x-auto border rounded-xl bg-white text-xs">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      {parsedHeaders.slice(0, 5).map(h => (
                        <th key={h} className="p-2 font-bold text-gray-700">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {parsedRows.slice(0, 3).map((r, i) => (
                      <tr key={i}>
                        {parsedHeaders.slice(0, 5).map(h => (
                          <td key={h} className="p-2 text-gray-600">
                            {String(r[h] || '—')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* =========================================================================
          MANUAL ADD GUEST MODAL
          ========================================================================= */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Guest Party"
        subtitle="Manually create a guest entry with logistics, VIP status, and arrival details."
        maxWidth="2xl"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="gold"
              size="sm"
              isLoading={isSavingGuest}
              onClick={handleCreateGuest}
              leftIcon={<UserPlus className="w-4 h-4 text-brand-burgundy-900" />}
            >
              Save Guest Party
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateGuest} className="space-y-4 max-h-[70vh] overflow-y-auto px-1">
          {/* Basic Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                Guest / Party Name <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh & Kavita Singhal"
                value={addForm.full_name}
                onChange={e => setAddForm({ ...addForm, full_name: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-brand-burgundy-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                Contact Phone No. <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. +91 98765 43210"
                value={addForm.phone}
                onChange={e => setAddForm({ ...addForm, phone: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-mono focus:ring-2 focus:ring-brand-burgundy-600"
              />
            </div>
          </div>

          {/* Party Counts & Side */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-gray-50 p-3.5 rounded-2xl border border-gray-200">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                Total Pax
              </label>
              <input
                type="number"
                min={1}
                value={addForm.pax}
                onChange={e => setAddForm({ ...addForm, pax: parseInt(e.target.value) || 1 })}
                className="w-full p-2 rounded-lg border border-gray-300 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                Elders
              </label>
              <input
                type="number"
                min={0}
                value={addForm.elders_count}
                onChange={e => setAddForm({ ...addForm, elders_count: parseInt(e.target.value) || 0 })}
                className="w-full p-2 rounded-lg border border-gray-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                Children
              </label>
              <input
                type="number"
                min={0}
                value={addForm.children_count}
                onChange={e => setAddForm({ ...addForm, children_count: parseInt(e.target.value) || 0 })}
                className="w-full p-2 rounded-lg border border-gray-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                Side
              </label>
              <select
                value={addForm.side}
                onChange={e => setAddForm({ ...addForm, side: e.target.value })}
                className="w-full p-2 rounded-lg border border-gray-300 text-xs bg-white"
              >
                <option value="Groom Side">Groom Side</option>
                <option value="Bride Side">Bride Side</option>
                <option value="Both">Both</option>
              </select>
            </div>
          </div>

          {/* VIP & Origin City */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                Travelling From (City)
              </label>
              <input
                type="text"
                placeholder="e.g. New Delhi, Mumbai, London"
                value={addForm.city}
                onChange={e => setAddForm({ ...addForm, city: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-brand-burgundy-600"
              />
            </div>

            <div className="flex items-center gap-2 pt-4">
              <input
                type="checkbox"
                id="add-vip-check"
                checked={addForm.is_vip}
                onChange={e => setAddForm({ ...addForm, is_vip: e.target.checked })}
                className="w-4 h-4 text-brand-burgundy-700 rounded"
              />
              <label htmlFor="add-vip-check" className="font-bold text-xs text-gray-800 cursor-pointer flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-gold-600" />
                <span>Mark as VIP Guest (Elevated Chauffeur & Hamper SOP)</span>
              </label>
            </div>
          </div>

          {/* Arrival Logistics Header */}
          <div className="pt-2 border-t">
            <h4 className="font-bold font-heading text-xs text-brand-burgundy-900 uppercase tracking-wider mb-2">
              Arrival Logistics & Transport Leg
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">Arrival Date</label>
                <input
                  type="date"
                  value={addForm.arrival_date}
                  onChange={e => setAddForm({ ...addForm, arrival_date: e.target.value })}
                  className="w-full p-2 rounded-lg border border-gray-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">Arrival Time</label>
                <input
                  type="text"
                  placeholder="e.g. 11:30 AM"
                  value={addForm.arrival_time}
                  onChange={e => setAddForm({ ...addForm, arrival_time: e.target.value })}
                  className="w-full p-2 rounded-lg border border-gray-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">Mode</label>
                <select
                  value={addForm.mode}
                  onChange={e => setAddForm({ ...addForm, mode: e.target.value })}
                  className="w-full p-2 rounded-lg border border-gray-300 text-xs bg-white"
                >
                  <option value="flight">Flight</option>
                  <option value="train">Train</option>
                  <option value="car">Personal Car</option>
                  <option value="cab">Taxi / Cab</option>
                  <option value="bus">Bus / Coach</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">Carrier / Flight / Train No.</label>
                <input
                  type="text"
                  placeholder="e.g. IndiGo 6E-2134"
                  value={addForm.service_number}
                  onChange={e => setAddForm({ ...addForm, service_number: e.target.value })}
                  className="w-full p-2 rounded-lg border border-gray-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">Drive / Pickup Arrangement</label>
                <select
                  value={addForm.drive_arrangement}
                  onChange={e => setAddForm({ ...addForm, drive_arrangement: e.target.value })}
                  className="w-full p-2 rounded-lg border border-gray-300 text-xs bg-white"
                >
                  <option value="company_pickup">Company / Event Pickup (Station/Airport)</option>
                  <option value="chauffeur">Dedicated Chauffeur Car</option>
                  <option value="self_drive">Self-Drive / Own Arrangement</option>
                </select>
              </div>
            </div>
          </div>

          {/* Preferences & Dietary */}
          <div className="pt-2 border-t grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">Dietary Preference</label>
              <input
                type="text"
                placeholder="e.g. Jain food, strict vegetarian"
                value={addForm.dietary_preference}
                onChange={e => setAddForm({ ...addForm, dietary_preference: e.target.value })}
                className="w-full p-2 rounded-lg border border-gray-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">Luggage Details</label>
              <input
                type="text"
                placeholder="e.g. 3 large bags, 1 stroller"
                value={addForm.luggage_details}
                onChange={e => setAddForm({ ...addForm, luggage_details: e.target.value })}
                className="w-full p-2 rounded-lg border border-gray-300 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-600 mb-1">Hospitality Notes & Special Requests</label>
            <textarea
              rows={2}
              placeholder="e.g. High floor requested, ground floor for grandparents"
              value={addForm.preferences}
              onChange={e => setAddForm({ ...addForm, preferences: e.target.value })}
              className="w-full p-2 rounded-lg border border-gray-300 text-xs"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
