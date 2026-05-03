import React from 'react';
import Desktop from './components/os/Desktop';
import './index.css';
import './App.css';

const OSWrapper = () => {
    return (
        <div className="os-container" style={{ 
            width: '100%', 
            height: '100%', 
            display: 'flex', 
            position: 'relative', 
            overflow: 'hidden',
            backgroundColor: '#008080' 
        }}>
            <Desktop />
        </div>
    );
};

export default OSWrapper;
