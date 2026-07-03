import React, { Component } from 'react';

class VideoViewer extends Component {
  render() {
    const { url, name } = this.props;
    return (
      <div className="video-viewer">
        <video
          key={url}
          controls
          autoPlay={false}
          style={{ maxWidth: '100%', maxHeight: '80vh', borderRadius: '6px' }}
        >
          <source src={url} />
          Your browser does not support the video tag.
        </video>
        <p className="viewer-filename-label">{name}</p>
      </div>
    );
  }
}

export default VideoViewer;
