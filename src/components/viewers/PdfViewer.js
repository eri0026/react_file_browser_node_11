import React, { Component } from 'react';

class PdfViewer extends Component {
  render() {
    const { url } = this.props;
    return (
      <div className="pdf-viewer">
        <iframe
          src={url}
          title="PDF Viewer"
          style={{ width: '100%', height: '80vh', border: 'none', borderRadius: '6px', background: '#fff' }}
        />
      </div>
    );
  }
}

export default PdfViewer;
