import React, { useState, useMemo } from 'react';
import { ChevronDownIcon, SearchIcon, ChevronLeftIcon, ChevronRightIcon } from './icons';

// Data structures and sample data
interface Lead {
  id: number;
  name: string;
  avatar: string;
  company: string;
  email: string;
  phone: string;
  status: 'New' | 'Contacted' | 'Qualified' | 'Lost';
}

const sampleLeads: Lead[] = [
  { id: 1, name: 'Elena Rodriguez', avatar: 'https://i.pravatar.cc/150?u=elena', company: 'Innovate Solutions', email: 'elena@innovate.com', phone: '(555) 123-4567', status: 'New' },
  { id: 2, name: 'Marcus Chen', avatar: 'https://i.pravatar.cc/150?u=marcus', company: 'Quantum Dynamics', email: 'marcus.c@quantum.io', phone: '(555) 234-5678', status: 'Contacted' },
  { id: 3, name: 'Aisha Khan', avatar: 'https://i.pravatar.cc/150?u=aisha', company: 'Apex Enterprises', email: 'a.khan@apex.com', phone: '(555) 345-6789', status: 'Qualified' },
  { id: 4, name: 'David Miller', avatar: 'https://i.pravatar.cc/150?u=david', company: 'Starlight Media', email: 'david.miller@starlight.co', phone: '(555) 456-7890', status: 'Lost' },
  { id: 5, name: 'Sophia Loren', avatar: 'https://i.pravatar.cc/150?u=sophia', company: 'Evergreen Co.', email: 'sophia@evergreen.com', phone: '(555) 567-8901', status: 'New' },
  { id: 6, name: 'James Wilson', avatar: 'https://i.pravatar.cc/150?u=james', company: 'Quantum Dynamics', email: 'j.wilson@quantum.io', phone: '(555) 678-9012', status: 'Qualified' },
  { id: 7, name: 'Olivia Martinez', avatar: 'https://i.pravatar.cc/150?u=olivia', company: 'Innovate Solutions', email: 'olivia.m@innovate.com', phone: '(555) 789-0123', status: 'Contacted' },
  { id: 8, name: 'Lucas Hernandez', avatar: 'https://i.pravatar.cc/150?u=lucas', company: 'Starlight Media', email: 'lucas.h@starlight.co', phone: '(555) 890-1234', status: 'Contacted' },
  { id: 9, name: 'Chloe Kim', avatar: 'https://i.pravatar.cc/150?u=chloe', company: 'Apex Enterprises', email: 'chloe.k@apex.com', phone: '(555) 901-2345', status: 'New' },
  { id: 10, name: 'Daniel Garcia', avatar: 'https://i.pravatar.cc/150?u=daniel', company: 'Innovate Solutions', email: 'daniel.g@innovate.com', phone: '(555) 012-3456', status: 'Qualified' },
  { id: 11, name: 'Grace Lee', avatar: 'https://i.pravatar.cc/150?u=grace', company: 'Evergreen Co.', email: 'grace.l@evergreen.com', phone: '(555) 123-4568', status: 'Lost' },
  { id: 12, name: 'Benjamin Clark', avatar: 'https://i.pravatar.cc/150?u=benjamin', company: 'Quantum Dynamics', email: 'ben.c@quantum.io', phone: '(555) 234-5679', status: 'New' },
  { id: 13, name: 'Zoe Hall', avatar: 'https://i.pravatar.cc/150?u=zoe', company: 'Starlight Media', email: 'zoe.h@starlight.co', phone: '(555) 345-6780', status: 'Contacted' },
  { id: 14, name: 'Matthew King', avatar: 'https://i.pravatar.cc/150?u=matthew', company: 'Apex Enterprises', email: 'matthew.k@apex.com', phone: '(555) 456-7891', status: 'Qualified' },
  { id: 15, name: 'Lily Scott', avatar: 'https://i.pravatar.cc/150?u=lily', company: 'Innovate Solutions', email: 'lily.s@innovate.com', phone: '(555) 567-8902', status: 'New' },
];

const statusStyles: { [key in Lead['status']]: string } = {
    New: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-blue-500/20',
    Contacted: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 ring-yellow-500/20',
    Qualified: 'bg-green-500/10 text-green-600 dark:text-green-400 ring-green-500/20',
    Lost: 'bg-red-500/10 text-red-600 dark:text-red-400 ring-red-500/20',
};

const LeadStatusBadge: React.FC<{ status: Lead['status'] }> = ({ status }) => (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusStyles[status]} ring-1 ring-inset ring-current`}>
        {status}
    </span>
);

type SortableKey = keyof Lead;

const LeadsPage: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<{ key: SortableKey | null; direction: 'ascending' | 'descending' }>({
        key: 'name',
        direction: 'ascending',
    });
    const [currentPage, setCurrentPage] = useState(1);
    const leadsPerPage = 10;

    const filteredAndSortedLeads = useMemo(() => {
        const filtered = sampleLeads.filter(lead =>
            lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            lead.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
            lead.email.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (sortConfig.key !== null) {
            filtered.sort((a, b) => {
                const aVal = a[sortConfig.key!];
                const bVal = b[sortConfig.key!];
                if (aVal < bVal) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (aVal > bVal) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return filtered;
    }, [searchTerm, sortConfig]);

    const paginatedLeads = useMemo(() => {
        const startIndex = (currentPage - 1) * leadsPerPage;
        return filteredAndSortedLeads.slice(startIndex, startIndex + leadsPerPage);
    }, [filteredAndSortedLeads, currentPage]);

    const totalPages = Math.ceil(filteredAndSortedLeads.length / leadsPerPage);

    const requestSort = (key: SortableKey) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: SortableKey) => {
        if (sortConfig.key !== key) {
            return null;
        }
        return (
            <ChevronDownIcon className={`w-4 h-4 transition-transform duration-200 ${sortConfig.direction === 'ascending' ? 'rotate-180' : ''}`} />
        );
    };

    const headers: { key: SortableKey; label: string }[] = [
        { key: 'name', label: 'Name' },
        { key: 'company', label: 'Company' },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'status', label: 'Status' },
    ];

    return (
        <div>
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Leads Management</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Track and manage potential clients and opportunities.</p>
            </header>

            <div className="mb-6">
                <div className="relative w-full max-w-sm">
                    <input
                        type="text"
                        placeholder="Search by name, company, or email..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-900/50 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                        aria-label="Search leads"
                    />
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
            </div>

            <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 dark:bg-gray-900 text-xs text-gray-700 dark:text-gray-400 uppercase tracking-wider">
                            <tr>
                                {headers.map(({ key, label }) => (
                                    <th key={key} scope="col" className="px-6 py-3">
                                        <button onClick={() => requestSort(key)} className="group flex items-center gap-2">
                                            {label}
                                            <span className="opacity-50 group-hover:opacity-100 transition-opacity">
                                                {getSortIcon(key)}
                                            </span>
                                        </button>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedLeads.length > 0 ? (
                                paginatedLeads.map(lead => (
                                    <tr key={lead.id} className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                            <div className="flex items-center gap-3">
                                                <img src={lead.avatar} alt={lead.name} className="w-8 h-8 rounded-full" />
                                                <span>{lead.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{lead.company}</td>
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{lead.email}</td>
                                        <td className="px-6 py-4 font-mono text-gray-500 dark:text-gray-400">{lead.phone}</td>
                                        <td className="px-6 py-4"><LeadStatusBadge status={lead.status} /></td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={headers.length} className="text-center py-16 text-gray-500 dark:text-gray-400">
                                        No leads found matching your search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {totalPages > 1 && (
                     <div className="p-4 flex items-center justify-between border-t border-gray-200 dark:border-gray-800">
                        <button 
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="px-3 py-1.5 text-sm font-medium text-gray-600 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                        >
                            <ChevronLeftIcon className="w-4 h-4"/> Previous
                        </button>
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                            Page <span className="font-medium">{currentPage}</span> of <span className="font-medium">{totalPages}</span>
                        </span>
                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="px-3 py-1.5 text-sm font-medium text-gray-600 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                        >
                            Next <ChevronRightIcon className="w-4 h-4"/>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LeadsPage;