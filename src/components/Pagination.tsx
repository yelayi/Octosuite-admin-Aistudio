import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from './Icons';
import { Wc } from '../wc/library';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

/** Local implementation, used only when the shared web component library cannot be loaded. */
const LocalPagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  if (totalPages <= 0) return null;

  return (
    <div className="flex items-center gap-1.5 text-sm tabular-nums">
      <button 
        type="button"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="px-3 h-7 text-[11px] font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2C2C2C] rounded-[4px] hover:bg-gray-50 dark:hover:bg-[#242424] transition-colors disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer whitespace-nowrap"
      >
        Previous
      </button>
      
      <div className="flex items-center gap-1 mx-1">
        {getPageNumbers().map((page, index) => (
          <React.Fragment key={index}>
            {page === '...' ? (
              <span className="px-1.5 text-gray-400 text-xs leading-none">
                ...
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onPageChange(page as number)}
                className={`min-w-[28px] h-7 px-2 text-[11px] font-semibold rounded-[4px] transition-colors cursor-pointer ${
                  currentPage === page 
                    ? 'bg-[#474D22] text-white dark:bg-[#B4C23E] dark:text-[#111111]' 
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-[#222222] hover:text-[#161616] dark:hover:text-white'
                }`}
              >
                {page}
              </button>
            )}
          </React.Fragment>
        ))}
      </div>

      <button 
        type="button"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="px-3 h-7 text-[11px] font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2C2C2C] rounded-[4px] hover:bg-gray-50 dark:hover:bg-[#242424] transition-colors disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center mr-1 cursor-pointer whitespace-nowrap"
      >
        Next
      </button>

      <div className="flex items-center gap-2 border-l border-gray-200 dark:border-[#2A2A2A] pl-3 ml-1">
        <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">Go to</span>
        <input 
          type="number"
          min={1}
          max={totalPages}
          aria-label="Go to page"
          className="w-12 h-7 bg-white dark:bg-[#181818] border border-gray-200 dark:border-[#2E2E2E] rounded-[4px] text-[11px] text-center focus:outline-none focus:border-brand-medium text-[#161616] dark:text-gray-200 tabular-nums"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              const val = parseInt((e.target as HTMLInputElement).value);
              if (!isNaN(val) && val >= 1 && val <= totalPages) {
                onPageChange(val);
                (e.target as HTMLInputElement).value = '';
              }
            }
          }}
          onBlur={(e) => {
            const val = parseInt(e.target.value);
            if (!isNaN(val) && val >= 1 && val <= totalPages) {
              onPageChange(val);
            }
            e.target.value = '';
          }}
        />
      </div>
    </div>
  );
};

/** Pagination from the shared web component library, with the local version as fallback. */
export const Pagination: React.FC<PaginationProps> = (props) => (
  <Wc name="Pagination" {...props} fallback={<LocalPagination {...props} />} />
);
