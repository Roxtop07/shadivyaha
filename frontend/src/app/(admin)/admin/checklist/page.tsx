'use client';

import React, { useState } from 'react';
import { CheckSquare, Plus, CheckCircle2, Clock, Calendar } from 'lucide-react';
import { ShinyButton } from '@/components/ui/shiny-button';
import { useToast } from '@/components/ui/toast';
import { clsx } from 'clsx';

interface Task {
  id: string;
  title: string;
  dept: string;
  due: string;
  completed: boolean;
  lead: string;
}

export default function ChecklistPage() {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([
    { id: 't1', title: 'Verify 24K Gold Floral Mandap truss with production team', dept: 'Production', due: 'Oct 23', completed: false, lead: 'Sunita Roy' },
    { id: 't2', title: 'Confirm arrival flight numbers for 14 VIP Singhania family guests', dept: 'Logistics', due: 'Oct 23', completed: false, lead: 'Karan Sharma' },
    { id: 't3', title: 'Deliver personalized hampers & keycards to 64 suites', dept: 'Hospitality', due: 'Oct 24', completed: false, lead: 'Mehak Bhandari' },
    { id: 't4', title: 'Royal banquet menu tasting & Jain counter signoff', dept: 'F&B', due: 'Oct 24', completed: false, lead: 'Chef Vikram' },
    { id: 't5', title: 'Execute soundcheck for Sufi band at Poolside Lawn', dept: 'Entertainment', due: 'Oct 24', completed: true, lead: 'Rohan Mehra' },
    { id: 't6', title: 'Submit police permission for fireworks display', dept: 'Production', due: 'Oct 22', completed: true, lead: 'Sunita Roy' },
  ]);

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const next = !t.completed;
        showToast(next ? `Marked "${t.title}" as completed!` : `Reopened "${t.title}"`, 'success');
        return { ...t, completed: next };
      }
      return t;
    }));
  };

  const pendingCount = tasks.filter(t => !t.completed).length;

  return (
    <div className="space-y-6 select-none font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D97387]/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#391F38]">
              Wedding Master Checklist
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FFF2F0] text-[#D97387] text-[10px] font-extrabold uppercase border border-[#D97387]/30">
              {pendingCount} Pending Tasks
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Track milestones across all departments before and during the wedding ceremonies.
          </p>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-3">
        <div className="divide-y divide-[#D97387]/15">
          {tasks.map(task => (
            <div
              key={task.id}
              onClick={() => toggleTask(task.id)}
              className={clsx(
                'py-3.5 px-3 flex items-center justify-between gap-3 rounded-2xl cursor-pointer transition-all hover:bg-[#FFF9F8]',
                task.completed && 'opacity-60'
              )}
            >
              <div className="flex items-center gap-3">
                <div className={clsx(
                  'w-6 h-6 rounded-lg flex items-center justify-center transition-colors',
                  task.completed ? 'bg-[#2E6F54] text-white' : 'border-2 border-gray-300'
                )}>
                  {task.completed && <CheckCircle2 className="w-4 h-4" />}
                </div>
                <div>
                  <span className={clsx('text-xs font-bold text-gray-900 block', task.completed && 'line-through text-gray-400')}>
                    {task.title}
                  </span>
                  <span className="text-[10px] text-[#D97387] font-semibold">
                    {task.dept} • Lead: {task.lead}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-500 font-mono">
                <Calendar className="w-3.5 h-3.5 text-[#D97387]" />
                <span>Due {task.due}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
