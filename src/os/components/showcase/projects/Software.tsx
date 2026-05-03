import React from 'react';
import ResumeDownload from '../ResumeDownload';
import VideoAsset from '../../general/VideoAsset';
import { featuredProjects, sideProjects } from '../../../../projectsData';

export interface SoftwareProjectsProps {}

const SoftwareProjects: React.FC<SoftwareProjectsProps> = (props) => {
    return (
        <div className="site-page-content">
            <h1>Software</h1>
            <h3>Projects</h3>
            <br />
            <p>
                Below are some of my favorite software projects I have worked on
                over the last few years.
            </p>
            <br />
            <ResumeDownload />
            <br />
            {featuredProjects.map((project, index) => (
                <div className="text-block" key={project.id}>
                    <h2>{project.title}</h2>
                    <br />
                    <p>{project.description}</p>
                    <br />
                    <p><b>Problem Solved:</b> {project.problemSolved}</p>
                    <br />
                    <div className="captioned-image">
                        <VideoAsset src={project.previewVideo} />
                        <p style={styles.caption}>
                            <sub>
                                <b>Figure {index + 1}:</b> {project.title} Preview.
                            </sub>
                        </p>
                    </div>
                    <br />
                    <h3>Tags:</h3>
                    <ul>
                        {project.tags.map((tag) => (
                            <li key={tag}>{tag}</li>
                        ))}
                    </ul>
                </div>
            ))}
            
            <br />
            <h1>Side</h1>
            <h3>Projects</h3>
            <br />
            {sideProjects.map((project, index) => (
                <div className="text-block" key={project.id}>
                    <h2>{project.title}</h2>
                    <br />
                    <p>{project.description}</p>
                    <br />
                    <div className="captioned-image">
                        <VideoAsset src={project.previewVideo} />
                        <p style={styles.caption}>
                            <sub>
                                <b>Figure {featuredProjects.length + index + 1}:</b> {project.title} Preview.
                            </sub>
                        </p>
                    </div>
                    <br />
                    <h3>Tags:</h3>
                    <ul>
                        {project.tags.map((tag) => (
                            <li key={tag}>{tag}</li>
                        ))}
                    </ul>
                </div>
            ))}
            <ResumeDownload />
        </div>
    );
};

const styles: StyleSheetCSS = {
    video: {
        width: '100%',
        padding: 12,
    },
    caption: {
        width: '80%',
    },
};

export default SoftwareProjects;
