import React from 'react';
import { Project } from '../../types';
import { DollarSignIcon } from '../icons';

const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

const StatCard: React.FC<{ title: string; value: string; description?: string; }> = ({ title, value, description }) => (
    <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
        <p className="text-3xl font-semibold text-gray-900 dark:text-white mt-2">{value}</p>
        {description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{description}</p>}
    </div>
);

interface ProjectSummarySalesProps {
    project: Project;
}

const ProjectSummarySales: React.FC<ProjectSummarySalesProps> = ({ project }) => {
    // Mock data for demonstration purposes
    const totalRevenue = 45231.89;
    const totalCosts = 28750.00;
    const netProfit = totalRevenue - totalCosts;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    const projectBudget = parseFloat(project.budget.replace(/[^0-9.-]+/g, ""));
    const budgetUtilization = projectBudget > 0 ? (totalCosts / projectBudget) * 100 : 0;
    const budgetRemaining = projectBudget - totalCosts;

    return (
        <div className="space-y-8">
            <header>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Sales & Financial Summary</h2>
                <p className="mt-1 text-gray-500 dark:text-gray-400">An overview of the financial performance for {project.name}.</p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Revenue" value={formatCurrency(totalRevenue)} />
                <StatCard title="Total Costs" value={formatCurrency(totalCosts)} />
                <StatCard title="Net Profit" value={formatCurrency(netProfit)} />
                <StatCard title="Profit Margin" value={`${profitMargin.toFixed(1)}%`} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                    <h3 className="text-lg font-semibold">Budget vs. Actuals</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {formatCurrency(totalCosts)} spent out of {formatCurrency(projectBudget)}
                    </p>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mt-4">
                        <div
                            className="bg-green-500 h-2.5 rounded-full"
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
                            <span className="font-mono text-green-600 dark:text-green-400">{formatCurrency(totalRevenue)}</span>
                        </li>
                        <li className="flex justify-between items-center">
                            <span className="text-gray-700 dark:text-gray-300">Costs</span>
                            <span className="font-mono text-red-600 dark:text-red-400">- {formatCurrency(totalCosts)}</span>
                        </li>
                        <li className="flex justify-between items-center border-t dark:border-gray-700 pt-3 mt-2">
                            <span className="font-semibold text-gray-900 dark:text-white">Net Profit</span>
                            <span className="font-mono font-semibold text-gray-900 dark:text-white">{formatCurrency(netProfit)}</span>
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