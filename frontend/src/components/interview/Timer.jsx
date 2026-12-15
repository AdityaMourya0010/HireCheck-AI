import React from 'react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

function Timer({ timeLeft, totalTime }) {
  const percentage = (timeLeft / totalTime) * 100;

  return (
    <div className="w-14 h-14">
      <CircularProgressbar
        value={percentage}
        text={`${timeLeft}s`}
        styles={buildStyles({
          pathColor: timeLeft < 10 ? '#ef4444' : '#ffffff', // 10 sec se kam hone pe red
          textColor: '#ffffff',
          trailColor: 'rgba(255,255,255,0.1)',
        })}
      />
    </div>
  );
}

export default Timer;