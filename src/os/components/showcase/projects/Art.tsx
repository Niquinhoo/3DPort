import React from 'react';

export interface ArtProjectsProps {}

const ArtProjects: React.FC<ArtProjectsProps> = (props) => {
    return (
        <div className="site-page-content">
            <h1>Art & Design</h1>
            <h3>Endeavors</h3>
            <br />
            <div className="text-block">
                <p>
                    Beyond software development, I have a deep interest in art, design, and visual storytelling. 
                    This space is dedicated to my creative projects and design explorations.
                </p>
                <br />
                <p>
                    I am constantly experimenting with new visual styles and techniques. 
                    Expect to see digital art, UI designs, and other creative works here soon.
                </p>
            </div>
        </div>
    );
};

export default ArtProjects;
