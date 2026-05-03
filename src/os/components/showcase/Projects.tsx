import React from 'react';
import { useNavigate } from 'react-router';

export interface ProjectsProps {}

interface ProjectBoxProps {
    title: string;
    subtitle: string;
    route: string;
}

const ProjectBox: React.FC<ProjectBoxProps> = ({
    title,
    subtitle,
    route,
}) => {
    const navigation = useNavigate();

    const handleClick = () => {
        navigation(`/projects/${route}`);
    };

    return (
        <div
            onMouseDown={handleClick}
            className="big-button-container"
            style={styles.projectLink}
        >
            <div style={styles.projectLinkLeft}>
                <div style={styles.projectText}>
                    <h1 style={{ fontSize: 48 }}>{title}</h1>
                    <h3>{subtitle}</h3>
                </div>
            </div>
            <div style={styles.projectLinkRight}></div>
        </div>
    );
};

const Projects: React.FC<ProjectsProps> = (props) => {
    return (
        <div className="site-page-content">
            <h1 style={{ marginLeft: -16 }}>Projects</h1>
            <h3>& Hobbies</h3>
            <br />
            <p>
                Click on one of the areas below to check out some of my favorite
                projects I've done in that field.
            </p>
            <br />
            <div style={styles.projectLinksContainer}>
                <ProjectBox
                    title="Software"
                    subtitle="PROJECTS"
                    route="software"
                />
                <ProjectBox
                    title="Music"
                    subtitle="VENTURES"
                    route="music"
                />
                <ProjectBox
                    title="Art"
                    subtitle="ENDEAVORS"
                    route="art"
                />
            </div>
        </div>
    );
};

const styles: StyleSheetCSS = {
    projectLinksContainer: {
        flexDirection: 'column',
        width: '100%',
        display: 'flex',
        flex: 1,
    },
    projectLink: {
        marginBottom: 24,
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    projectLinkLeft: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
    },
    projectText: {
        marginLeft: 16,
        flexDirection: 'column',
        display: 'flex',
    },
    projectLinkRight: {
        width: 0,
        height: 0,
        borderTop: '20px solid transparent',
        borderBottom: '20px solid transparent',
        borderLeft: '20px solid black',
    },
};

export default Projects;
