import React, { useState, useEffect } from 'react';
import { Project } from '../../types';
import { DollarSignIcon } from '../icons';
import Button from '../Button';
import { supabase } from '../../lib/supabaseClient';

const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

const StatCard: React.FC<{ title: string; value: string | React.ReactNode; description?: string; }> = ({ title, value, description }) => (
    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
        <div className="text-3xl font-semibold text-gray-900 dark:text-white mt-2">{value}</div>
        {description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{description}</p>}
    </div>
);

interface ProjectSummarySalesProps {
    project: Project;
    onProjectUpdate: () => void;
}

const ProjectSummarySales: React.FC<ProjectSummarySalesProps> = ({ project, onProjectUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [financials, setFinancials] = useState({ earnings: project.earnings || 0, costs: project.costs || 0 });
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        setFinancials({ earnings: project.earnings || 0, costs: project.costs || 0 });
    }, [project]);

    const handleSave = async () => {
        setIsLoading(true);
        const { error } = await supabase.from('projects')
            .update({ earnings: financials.earnings, costs: financials.costs })
            .eq('id', project.id);
        if (error) {
            alert("Failed to save financials.");
        } else {
            await onProjectUpdate();
            setIsEditing(false);
        }
        setIsLoading(false);
    };

    const netProfit = financials.earnings - financials.costs;
    const profitMargin = financials.earnings > 0 ? (netProfit / financials.earnings) * 100 : 0;
    const projectBudget = project.budget || 0;
    const budgetUtilization = projectBudget > 0 ? (financials.costs / projectBudget) * 100 : 0;
    const budgetRemaining = projectBudget - financials.costs;

    return (
        <div className="space-y-8">
            <header className="flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Sales & Financial Summary</h2>
                    <p className="mt-1 text-gray-500 dark:text-gray-400">An overview of the financial performance for {project.name}.</p>
                </div>
                <div>
                    {isEditing ? (
                        <div className="flex gap-2">
                            <Button variant="secondary" onClick={() => setIsEditing(false)}>Cancel</Button>
                            <Button variant="primary" onClick={handleSave} disabled={isLoading}>{isLoading ? 'Saving...' : 'Save'}</Button>
                        </div>
                    ) : (
                        <Button variant="primary" onClick={() => setIsEditing(true)}>Edit Financials</Button>
                    )}
                </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Total Revenue" 
                    value={isEditing ? <input type="number" value={financials.earnings} onChange={e => setFinancials(f => ({...f, earnings: parseFloat(e.target.value) || 0}))} className="w-full text-3xl font-semibold bg-transparent border-b-2 focus:outline-none focus:border-indigo-500" /> : formatCurrency(financials.earnings)} 
                />
                 <StatCard 
                    title="Total Costs" 
                    value={isEditing ? <input type="number" value={financials.costs} onChange={e => setFinancials(f => ({...f, costs: parseFloat(e.target.value) || 0}))} className="w-full text-3xl font-semibold bg-transparent border-b-2 focus:outline-none focus:border-indigo-500" /> : formatCurrency(financials.costs)} 
                />
                <StatCard title="Net Profit" value={formatCurrency(netProfit)} />
                <StatCard title="Profit Margin" value={`${profitMargin.toFixed(1)}%`} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                    <h3 className="text-lg font-semibold">Budget vs. Actuals</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {formatCurrency(financials.costs)} spent out of {formatCurrency(projectBudget)}
                    </p>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mt-4">
                        <div
                            className={`h-2.5 rounded-full ${budgetUtilization > 100 ? 'bg-red-500' : 'bg-green-500'}`}
                            style={{ width: `${Math.min(budgetUtilization, 100)}%` }}
                        ></div>
                    </div>
                    <div className="mt-4 flex justify-between text-sm">
                        <span className="font-medium text-gray-800 dark:text-gray-200">Budget Remaining: {formatCurrency(budgetRemaining)}</span>
                        <span className="text-gray-500 dark:text-gray-400">{budgetUtilization.toFixed(1)}% Used</span>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                    <h3 className="text-lg font-semibold">Profitability Analysis</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">A breakdown of project profitability.</p>
                    <ul className="mt-4 space-y-3">
                        <li className="flex justify-between items-center">
                            <span className="text-gray-700 dark:text-gray-300">Revenue</span>
                            <span className="font-mono text-green-600 dark:text-green-400">{formatCurrency(financials.earnings)}</span>
                        </li>
                        <li className="flex justify-between items-center">
                            <span className="text-gray-700 dark:text-gray-300">Costs</span>
                            <span className="font-mono text-red-600 dark:text-red-400">- {formatCurrency(financials.costs)}</span>
                        </li>
                        <li className="flex justify-between items-center border-t dark:border-gray-700 pt-3 mt-2">
                            <span className="font-semibold text-gray-900 dark:text-white">Net Profit</span>
                            <span className={`font-mono font-semibold ${netProfit >= 0 ? 'text-gray-900 dark:text-white' : 'text-red-600 dark:text-red-400'}`}>{formatCurrency(netProfit)}</span>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold">Revenue Breakdown (Placeholder)</h3>
                <div className="mt-4 h-64 flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
                    <DollarSignIcon className="w-12 h-12 opacity-50" />
                    <span className="ml-4">A detailed financial chart will be displayed here.</span>
                </div>
            </div>
        </div>
    );
};

export default ProjectSummarySales;