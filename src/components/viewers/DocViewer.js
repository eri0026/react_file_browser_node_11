import React, { Component } from 'react';

class DocViewer extends Component {
  constructor(props) {
    super(props);
    this.state = { html: '', loading: true, error: null };
  }

  componentDidMount() {
    this.load(this.props.path);
  }

  componentDidUpdate(prev) {
    if (prev.path !== this.props.path) this.load(this.props.path);
  }

  load(filePath) {
    this.setState({ loading: true, error: null, html: '' });
    fetch(`/api/docx?path=${encodeURIComponent(filePath)}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) throw new Error(data.error);
        this.setState({ html: data.html, loading: false });
      })
      .catch(err => this.setState({ error: err.message, loading: false }));
  }

  render() {
    const { html, loading, error } = this.state;
    if (loading) return <div className="viewer-loading">Converting document...</div>;
    if (error)   return <div className="viewer-error">Error: {error}</div>;
    return (
      <div
        className="doc-viewer"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
}

export default DocViewer;
