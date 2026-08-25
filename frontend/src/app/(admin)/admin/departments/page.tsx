'use client';

import React, { useEffect, useState } from 'react';
import { useEvent } from '@/context/event-context';
import { api } from '@/lib/api/client';
import { Department, DepartmentMember } from '@/lib/api/types';
import { ShinyButton } from '@/components/ui/shiny-button';
import { useToast } from '@/components/ui/toast';
import {
  ShieldCheck,
  Users,
  Hotel,
  Car,
  Music,
  Sparkles,
  Utensils,
  Phone,
  Mail,
  CheckCircle2,
  Clock,
  Plus,
  X,
  MessageSquare,
  ChevronRight,
  UserCheck,
} from 'lucide-react';
import { clsx } from 'clsx';

export default function DepartmentsPage() {
  const { activeEvent, activeEventId } = useEvent();
  const { showToast } = useToast();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);

  // Form State for Assigning Staff
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newIsLead, setNewIsLead] = useState(false);

  const fetchDepartments = async () => {
    setIsLoading(true);
    try {
      const data = await api.getDepartments(activeEventId);
      setDepartments(data);
      if (selectedDept) {
        const updated = data.find(d => d.id === selectedDept.id);
        if (updated) setSelectedDept(updated);
      }
    } catch (e) {
      console.error(e);
      showToast('Failed to load departments roster', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, [activeEventId]);

  const handleAssignStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDept || !newName || !newRole || !newPhone) {
      showToast('Please fill in required staff details', 'error');
      return;
    }

    try {
      const updatedDept = await api.assignStaffToDepartment(activeEventId, selectedDept.id, {
        name: newName,
        role: newRole,
        phone: newPhone,
        email: newEmail || `${newName.toLowerCase().replace(/\s+/g, '')}@shaadivibha.com`,
        is_lead: newIsLead,
      });

      showToast(`Assigned ${newName} to ${selectedDept.name}!`, 'success');
      setSelectedDept(updatedDept);
      setNewName('');
      setNewRole('');
      setNewPhone('');
      setNewEmail('');
      setNewIsLead(false);
      setShowAssignModal(false);
      fetchDepartments();
    } catch (e) {
      showToast('Failed to assign staff member', 'error');
    }
  };

  const getDeptIcon = (slug: string) => {
    switch (slug) {
      case 'hospitality':
        return <Hotel className="w-5 h-5 text-[#5E3D5C]" />;
      case 'logistics':
        return <Car className="w-5 h-5 text-[#D97387]" />;
      case 'entertainment':
        return <Music className="w-5 h-5 text-[#7D7992]" />;
      case 'production':
        return <Sparkles className="w-5 h-5 text-[#5E3D5C]" />;
      case 'catering':
        return <Utensils className="w-5 h-5 text-[#D97387]" />;
      default:
        return <ShieldCheck className="w-5 h-5 text-[#5E3D5C]" />;
    }
  };

  const totalStaffCount = departments.reduce((sum, d) => sum + d.members_count, 0) || 54;
  const totalOpenTasks = departments.reduce((sum, d) => sum + d.open_tasks_count, 0) || 15;

  return (
    <div className="space-y-6 select-none font-sans">
      {/* Top Header & Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D97387]/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#391F38]">
              Departments & Staff Operations Roster
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3EF] text-[#2E6F54] text-[10px] font-extrabold uppercase border border-[#C7DFD4]">
              Active Roster
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Department heads, coordinator rosters, contact channels, and open checklist responsibilities.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-2xl bg-[#FFF9F8] border border-[#D97387]/30 text-xs font-bold text-[#5E3D5C]">
            <strong className="text-[#D97387]">{departments.length} Teams</strong> • {totalStaffCount} On-ground Staff
          </span>
        </div>
      </div>

      {/* Headline Stat Banner */}
      <div className="p-6 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-extrabold tracking-wider text-[#D97387] block">
            Operations Coordination
          </span>
          <h3 className="font-heading font-black text-xl text-[#391F38]">
            <span className="text-[#2E6F54]">{departments.length} Departments</span> actively running this wedding
          </h3>
          <p className="text-xs text-gray-600">
            {totalOpenTasks} open checklist milestones assigned across team heads. Click any department card to manage its roster.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ShinyButton
            variant="rose"
            size="sm"
            onClick={() => {
              if (departments.length > 0) setSelectedDept(departments[0]);
              setShowAssignModal(true);
            }}
            icon={<Plus className="w-4 h-4" />}
          >
            Assign Staff Member
          </ShinyButton>
        </div>
      </div>

      {/* Departments Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {departments.map((dept) => (
          <div
            key={dept.id}
            onClick={() => setSelectedDept(dept)}
            className="p-6 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury hover:border-[#D97387] hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
          >
            {/* Card Top */}
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 rounded-2xl bg-[#FFF2F0] border border-[#D97387]/30 flex items-center justify-center group-hover:scale-105 transition-transform">
                  {getDeptIcon(dept.slug)}
                </div>
                <span className="text-xs font-bold text-[#5E3D5C] bg-[#FFF9F8] px-2.5 py-0.5 rounded-full border border-[#D97387]/25 font-mono">
                  {dept.members_count} Staff
                </span>
              </div>

              <div>
                <h4 className="font-heading font-bold text-lg text-[#391F38] group-hover:text-[#5E3D5C] transition-colors">
                  {dept.name}
                </h4>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                  {dept.description}
                </p>
              </div>
            </div>

            {/* Department Lead & Avatar Row */}
            <div className="pt-3 border-t border-[#D97387]/15 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[9px] uppercase font-bold text-gray-400 block tracking-wider">
                    Department Head
                  </span>
                  <span className="text-xs font-bold text-[#391F38]">
                    {dept.head_name}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-[#D97387] bg-[#FFF2F0] px-2 py-0.5 rounded-md border border-[#D97387]/20">
                  {dept.open_tasks_count} Open Tasks
                </span>
              </div>

              {/* Avatar Row */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center -space-x-2">
                  {dept.members.slice(0, 4).map((member, idx) => (
                    <div
                      key={member.id || idx}
                      className="w-7 h-7 rounded-full bg-gradient-to-br from-[#5E3D5C] to-[#D97387] border-2 border-white flex items-center justify-center text-white text-[9px] font-bold shadow-xs"
                      title={`${member.name} (${member.role})`}
                    >
                      {member.avatar_initials || member.name[0]}
                    </div>
                  ))}
                  {dept.members_count > 4 && (
                    <div className="w-7 h-7 rounded-full bg-[#FFF2F0] border-2 border-white flex items-center justify-center text-[#5E3D5C] text-[9px] font-bold">
                      +{dept.members_count - 4}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1 text-xs font-bold text-[#D97387] group-hover:translate-x-0.5 transition-transform">
                  <span>View Roster</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Selected Department Roster Drawer / Modal */}
      {selectedDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white rounded-3xl border border-[#D97387]/30 shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#D97387]/20 bg-gradient-to-r from-[#FFF9F8] via-white to-[#FCE5E2] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF2F0] border border-[#D97387]/40 flex items-center justify-center">
                  {getDeptIcon(selectedDept.slug)}
                </div>
                <div>
                  <h3 className="font-heading font-black text-xl text-[#391F38]">
                    {selectedDept.name}
                  </h3>
                  <p className="text-xs text-gray-600">
                    Lead: <strong>{selectedDept.head_name}</strong> • {selectedDept.members_count} Members Assigned
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedDept(null)}
                className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content / Staff List */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="flex items-center justify-between">
                <h4 className="font-heading font-bold text-sm text-[#391F38]">
                  Event Staff Roster & Assigned Responsibilities
                </h4>
                <button
                  onClick={() => setShowAssignModal(true)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#D97387] hover:text-[#5E3D5C] px-2.5 py-1 rounded-xl bg-[#FFF2F0] border border-[#D97387]/30 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Staff to Team</span>
                </button>
              </div>

              <div className="divide-y divide-[#D97387]/15">
                {selectedDept.members.map((member) => (
                  <div key={member.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#5E3D5C] text-[#FAD3CE] font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
                        {member.avatar_initials || member.name[0]}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-gray-900">{member.name}</span>
                          {member.is_lead && (
                            <span className="px-2 py-0.2 rounded-full bg-[#EAF3EF] text-[#2E6F54] text-[9px] font-extrabold uppercase border border-[#C7DFD4]">
                              Team Head
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-[#D97387] font-semibold">{member.role}</span>
                        {member.tasks_assigned && member.tasks_assigned.length > 0 && (
                          <div className="text-[11px] text-gray-500 mt-0.5">
                            Tasks: {member.tasks_assigned.join(' • ')}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <a
                        href={`tel:${member.phone}`}
                        className="p-2 rounded-xl bg-[#FFF9F8] border border-[#D97387]/25 text-gray-600 hover:text-[#5E3D5C] transition-colors"
                        title="Call Staff"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={`https://wa.me/${member.phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-xl bg-[#EAF3EF] border border-[#C7DFD4] text-[#2E6F54] hover:bg-[#D8EDE4] transition-colors"
                        title="WhatsApp Staff"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#D97387]/20 bg-[#FAF6F6] flex justify-end">
              <button
                onClick={() => setSelectedDept(null)}
                className="px-5 py-2 rounded-2xl bg-[#5E3D5C] text-white text-xs font-bold shadow-md hover:bg-[#4A2C49] transition-colors cursor-pointer"
              >
                Close Roster
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Staff Member Form Modal */}
      {showAssignModal && selectedDept && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl border border-[#D97387]/40 shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#D97387]/20 pb-3">
              <div>
                <h4 className="font-heading font-black text-lg text-[#391F38]">
                  Assign Staff to {selectedDept.name}
                </h4>
                <p className="text-xs text-gray-500">Add a coordinator to this event's department roster.</p>
              </div>
              <button onClick={() => setShowAssignModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAssignStaff} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Staff Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tarun Joshi"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:outline-none focus:ring-1 focus:ring-[#5E3D5C]"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Assigned Role in this Wedding *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Welcome Desk & Luggage Tagging"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:outline-none focus:ring-1 focus:ring-[#5E3D5C]"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Phone Number (WhatsApp) *</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:outline-none focus:ring-1 focus:ring-[#5E3D5C]"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="staff@shaadivibha.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:outline-none focus:ring-1 focus:ring-[#5E3D5C]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="leadCheckbox"
                  checked={newIsLead}
                  onChange={(e) => setNewIsLead(e.target.checked)}
                  className="rounded border-gray-300 text-[#5E3D5C] focus:ring-[#5E3D5C]"
                />
                <label htmlFor="leadCheckbox" className="font-bold text-gray-700 cursor-pointer">
                  Designate as Department Lead for this wedding
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#D97387]/20">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-gray-600 font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <ShinyButton variant="rose" size="sm" type="submit">
                  Save & Assign Staff
                </ShinyButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
