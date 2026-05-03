import React from 'react';

export interface MusicProjectsProps {}

const MusicProjects: React.FC<MusicProjectsProps> = (props) => {
    return (
        <div className="site-page-content">
            <h1>Music & Sound</h1>
            <h3>Ventures</h3>
            <br />
            <div className="text-block">
                <p>
                    Music and sound design are areas I'm passionate about exploring. 
                    This section will eventually showcase my experiments with 
                    audio production and soundscapes.
                </p>
                <br />
                <p>
                    Stay tuned for updates as I document my musical journey and 
                    share some of my compositions.
                </p>
            </div>
        </div>
    );
};

export default MusicProjects;
