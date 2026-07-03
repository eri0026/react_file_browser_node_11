import React, { Component } from 'react';

class ImageViewer extends Component {
  constructor(props) {
    super(props);
    this.state = { zoom: 1, error: false };
    this.zoomIn  = this.zoomIn.bind(this);
    this.zoomOut = this.zoomOut.bind(this);
    this.reset   = this.reset.bind(this);
  }

  componentDidUpdate(prev) {
    if (prev.url !== this.props.url) this.setState({ zoom: 1, error: false });
  }

  zoomIn()  { this.setState(s => ({ zoom: Math.min(s.zoom + 0.25, 4) })); }
  zoomOut() { this.setState(s => ({ zoom: Math.max(s.zoom - 0.25, 0.25) })); }
  reset()   { this.setState({ zoom: 1 }); }

  render() {
    const { url, name } = this.props;
    const { zoom, error } = this.state;
    return (
      <div className="image-viewer">
        <div className="viewer-toolbar">
          <button onClick={this.zoomOut} disabled={zoom <= 0.25}>&#8722;</button>
          <span>{Math.round(zoom * 100)}%</span>
          <button onClick={this.zoomIn}  disabled={zoom >= 4}>&#43;</button>
          <button onClick={this.reset}>Reset</button>
        </div>
        {error
          ? <p className="viewer-error">Failed to load image.</p>
          : <div className="image-wrap">
              <img
                src={url}
                alt={name}
                style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
                onError={() => this.setState({ error: true })}
              />
            </div>
        }
      </div>
    );
  }
}

export default ImageViewer;
