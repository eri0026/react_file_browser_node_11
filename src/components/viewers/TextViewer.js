import React, { Component } from 'react';

class TextViewer extends Component {
  constructor(props) {
    super(props);
    this.state = { content: '', loading: true, error: null };
  }

  componentDidMount() {
    this.load(this.props.url);
  }

  componentDidUpdate(prev) {
    if (prev.url !== this.props.url) this.load(this.props.url);
  }

  load(url) {
    this.setState({ loading: true, error: null, content: '' });
    fetch(url)
      .then(r => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then(text => this.setState({ content: text, loading: false }))
      .catch(err => this.setState({ error: err.message, loading: false }));
  }

  render() {
    const { content, loading, error } = this.state;
    if (loading) return <div className="viewer-loading">Loading text...</div>;
    if (error)   return <div className="viewer-error">Error: {error}</div>;
    return (
      <div className="text-viewer">
        <pre>{content}</pre>
      </div>
    );
  }
}

export default TextViewer;
