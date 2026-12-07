import React from 'react';
import { AdminPagination } from './AdminPagination';

export interface AdminTableColumn {
  label: string;
  align?: 'left' | 'right';
}

interface AdminTableCardProps {
  columns: AdminTableColumn[];
  totalItems: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  emptyMessage?: string;
  children: React.ReactNode;
}

export const AdminTableCard: React.FC<AdminTableCardProps> = ({
  columns,
  totalItems,
  currentPage,
  onPageChange,
  emptyMessage = 'No records match your criteria.',
  children,
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead className="bg-[#023A23] text-white uppercase text-[11px] tracking-wider font-semibold">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.label}
                  className={`py-3.5 px-4 whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-700">
            {totalItems === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-12 px-4 text-center text-sm text-gray-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              children
            )}
          </tbody>
        </table>
      </div>
      <AdminPagination
        currentPage={currentPage}
        totalItems={totalItems}
        onPageChange={onPageChange}
      />
    </div>
  );
};
