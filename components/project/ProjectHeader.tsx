import React from 'react';
import { Project } from '../../types';

interface ProjectHeaderProps {
    project: Project;
    onBack: () => void;
}

const ProjectHeader: React.FC<ProjectHeaderProps> = ({ project, onBack }) => {
    // All content removed as per user request to simplify the project view.
    return (
        <header>
        </header>
    );
};

export default ProjectHeader;