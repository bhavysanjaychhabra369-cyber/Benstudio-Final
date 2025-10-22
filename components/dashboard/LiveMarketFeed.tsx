import React, { useState, useEffect } from 'react';
import { CheckCircleIcon, PackageIcon, UsersIcon, SparklesIcon } from '../icons';

interface FeedItem {
    icon: React.ReactNode;
    text: React.ReactNode;
    time: string;
}

const allFeedData: FeedItem[] = [
    {
        icon: <CheckCircleIcon className="w-5 h-5 text-green-500" />,
        text: <><strong>Amelia Vance</strong> just completed a 5 BHK villa project in the Hamptons.</>,
        time: "Just now",
    },
    {
        icon: <PackageIcon className="w-5 h-5 text-blue-500" />,
        text: <>The <strong>'Eames Lounge Chair'</strong> was sold 112 times this week, making it a top trend.</>,
        time: "2m ago",
    },
    {
        icon: <UsersIcon className="w-5 h-5 text-purple-500" />,
        text: <>New designer <strong>Samuel Lee</strong> joined the platform from Los Angeles.</>,
        time: "5m ago",
    },
    {
        icon: <SparklesIcon className="w-5 h-5 text-yellow-500" />,
        text: <>An AI-generated look for a <strong>'Minimalist Loft'</strong> was added to a project.</>,
        time: "15m ago",
    },
    {
        icon: <PackageIcon className="w-5 h-5 text-blue-500" />,
        text: <>A bulk order for <strong>'Velvet Green Sofas'</strong> was just placed for a hotel in Dubai.</>,
        time: "1h ago",
    },
    {
        icon: <CheckCircleIcon className="w-5 h-5 text-green-500" />,
        text: <><strong>Ben Carter's</strong> 'Sustainable Office' project reached the final milestone.</>,
        time: "3h ago",
    },
];

const LiveMarketFeed: React.FC = () => {
    const [currentItemIndex, setCurrentItemIndex] = useState(0);
    const [animationState, setAnimationState] = useState('enter');

    useEffect(() => {
        const interval = setInterval(() => {
            setAnimationState('exit');

            setTimeout(() => {
                setCurrentItemIndex(prevIndex => (prevIndex + 1) % allFeedData.length);
                setAnimationState('enter');
            }, 500); // This duration should match the exit animation time

        }, 4000); // Time each item is displayed

        return () => clearInterval(interval);
    }, []);

    const currentItem = allFeedData[currentItemIndex];

    return (
        <div className="w-full max-w-md bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4 backdrop-blur-sm min-h-[116px] flex flex-col">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-lg flex-shrink-0">Live Market Feed</h3>
            <div className="flex-grow flex items-center overflow-hidden">
                <div className={`flex items-start gap-4 w-full ${animationState === 'enter' ? 'feed-item-enter-active' : 'feed-item-exit-active'}`}>
                    <div className="flex-shrink-0 mt-1 bg-gray-100 dark:bg-gray-800 p-2 rounded-full">
                        {currentItem.icon}
                    </div>
                    <div className="flex-grow min-w-0">
                        <p className="text-sm text-gray-800 dark:text-gray-200">{currentItem.text}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{currentItem.time}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LiveMarketFeed;