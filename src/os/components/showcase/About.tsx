import React from 'react';
import { Link } from 'react-router-dom';
import ResumeDownload from './ResumeDownload';

export interface AboutProps {}

const About: React.FC<AboutProps> = (props) => {
    return (
        <div className="site-page-content">
            <h1 style={{ marginLeft: -16 }}>Welcome</h1>
            <h3>I'm a Software Engineer</h3>
            <br />
            <div className="text-block">
                <p>
                    I'm a software engineer passionate about building high-quality applications.
                </p>
                <br />
                <p>
                    Thank you for taking the time to check out my portfolio. I
                    really hope you enjoy exploring it as much as I enjoyed
                    building it. If you have any questions or comments, feel
                    free to contact me using{' '}
                    <Link to="/contact">this form</Link>.
                </p>
            </div>
            <ResumeDownload />
            <div className="text-block">
                <h3>About Me</h3>
                <br />
                <p>
                    I've been building things for as long as I can remember. 
                    I'm passionate about technology and always looking for new challenges.
                </p>
                <br />
                <p>
                    I love tackling complex problems and turning ideas into reality through code. 
                    My journey in software development has allowed me to work on a variety of projects, 
                    from web applications to interactive experiences.
                </p>
                <br />
                <p>
                    You can find some of my favorite projects on the{' '}
                    <Link to="/projects/software">Projects</Link> page.
                </p>
                <br />
                <h3>My Hobbies</h3>
                <br />
                <p>
                    Beyond software, I enjoy creative activities like{' '}
                    <Link to="/projects/music">Music Production</Link>{' '}
                    and <Link to="/projects/art">Digital Art</Link>. 
                    Exploring the intersection of technology and creativity is something I find incredibly fulfilling.
                </p>
                <br />
                <p>
                    Thanks for reading about me! I hope that you enjoy exploring
                    the rest of my portfolio website and everything it has to
                    offer.
                </p>
            </div>
        </div>
    );
};

const styles: StyleSheetCSS = {
    contentHeader: {
        marginBottom: 16,
        fontSize: 48,
    },
    image: {
        height: 'auto',
        width: '100%',
    },
};

export default About;
