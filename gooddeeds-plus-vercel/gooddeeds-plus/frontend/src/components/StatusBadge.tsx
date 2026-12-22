import React from 'react';

export const StatusBadge: React.FC<{ status: 'approved' | 'pending' | 'rejected' | string }> = ({ status }) => {
  const map: Record<string, { label: string; cls: string }> = {
    approved: { label: 'Approved', cls: 'badge badge-approved' },
    pending: { label: 'Pending Review', cls: 'badge badge-pending' },
    rejected: { label: 'Rejected', cls: 'badge badge-rejected' },
    alert_generated: { label: 'Alert Generated', cls: 'badge badge-rejected' },
    acknowledged: { label: 'Acknowledged', cls: 'badge badge-pending' },
    resolved: { label: 'Resolved', cls: 'badge badge-approved' },
  };
  const info = map[status] || { label: status, cls: 'badge' };
  return <span className={info.cls}>{info.label}</span>;
};
