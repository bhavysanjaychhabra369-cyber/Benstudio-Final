import React, { useState } from 'react';
import MoodboardListPage from './MoodboardListPage';
import ProjectMoodboard from './ProjectMoodboard';

const MoodboardFeature: React.FC = () => {
    const [selectedMoodboard, setSelectedMoodboard] = useState<{ id: string; name: string } | null>(null);

    if (selectedMoodboard) {
        return (
            <ProjectMoodboard 
                moodboardId={selectedMoodboard.id}
                moodboardName={selectedMoodboard.name}
                onBack={() => setSelectedMoodboard(null)} 
            />
        );
    }

    return <MoodboardListPage onSelectMoodboard={setSelectedMoodboard} />;
};

export default MoodboardFeature;