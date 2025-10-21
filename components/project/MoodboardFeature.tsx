import React, { useState } from 'react';
import MoodboardListPage from './MoodboardListPage';
import ProjectMoodboard from './ProjectMoodboard';
import { Project } from '../../types';

interface MoodboardFeatureProps {
    project: Project;
}

const MoodboardFeature: React.FC<MoodboardFeatureProps> = ({ project }) => {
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

    return <MoodboardListPage project={project} onSelectMoodboard={setSelectedMoodboard} />;
};

export default MoodboardFeature;