import React, { Component } from 'react';
import ImageViewer from './viewers/ImageViewer';
import VideoViewer from './viewers/VideoViewer';
import PdfViewer from './viewers/PdfViewer';
import TextViewer from './viewers/TextViewer';
import DocViewer from './viewers/DocViewer';

class Viewer extends Component {
  renderContent() {
    const { file } = this.props;
    if (!file) {
      return (
        <div className="viewer-empty">
          <span className="viewer-empty-icon">&#128193;</span>
          <p>Select a file to preview</p>
        </div>
      );
    }

    const url = `/files/${encodeURIComponent(file.path).replace(/%2F/g, '/')}`;

    switch (file.type) {
      case 'image':   return <ImageViewer url={url} name={file.name} />;
      case 'video':   return <VideoViewer url={url} name={file.name} />;
      case 'pdf':     return <PdfViewer   url={url} name={file.name} />;
      case 'text':    return <TextViewer  url={url} name={file.name} />;
      case 'doc':     return <DocViewer   path={file.path} name={file.name} />;
      default:
        return (
          <div className="viewer-unsupported">
            <p>&#10060; No preview available for <strong>{file.name}</strong></p>
            <a href={url} download={file.name} className="download-btn">
              &#11015; Download file
            </a>
          </div>
        );
    }
  }

  render() {
    const { file } = this.props;
    return (
      <main className="viewer">
        {file && (
          <div className="viewer-titlebar">
            <span className="viewer-filename">{file.name}</span>
            <a
              href={`/files/${encodeURIComponent(file.path).replace(/%2F/g, '/')}`}
              download={file.name}
              className="download-link"
              title="Download"
            >
              &#11015;
            </a>
          </div>
        )}
        <div className="viewer-content">
          {this.renderContent()}
        </div>
      </main>
    );
  }
}

export default Viewer;
