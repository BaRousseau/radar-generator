import * as d3 from 'd3';
import { JSDOM } from 'jsdom';

/**
 * Radar chart generator using D3.js
 */
export class RadarChart {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.centerX = width / 2;
    this.centerY = height / 2 + 30; // Offset for decorations
    this.radius = (Math.min(width, height) / 2) - 120;

    // Header positioning variables (easy to adjust)
    this.nameY = 76;           // Y position of the name text
    this.photoY = 130;         // Y position of the photo circle center
    this.photoRadius = 40;     // Radius of the photo circle
  }

  /**
   * Generate radar chart SVG for a person
   * @param {Object} person - Person object with skills
   * @returns {string} - SVG string
   */
  generateChart(person) {
    // Create a virtual DOM
    const dom = new JSDOM('<!DOCTYPE html><body></body>');
    const document = dom.window.document;
    const body = d3.select(document.body);

    // Create SVG
    const svg = body.append('svg')
      .attr('xmlns', 'http://www.w3.org/2000/svg')
      .attr('viewBox', `0 0 ${this.width} ${this.height}`)
      .attr('width', this.width)
      .attr('height', this.height);

    // Add styles
    svg.append('style').text(`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
      svg { background-color: #0a0e27; font-family: 'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif; }
    `);

    // Add SVG definitions (gradients and filters)
    this.addSVGDefinitions(svg, person.color);

    // Add Pokédex frame decorations
    this.addPokedexFrame(svg);

    // Add header with name
    this.addHeader(svg, person);

    // Create a group for the radar chart
    const chartGroup = svg.append('g')
      .attr('transform', `translate(0, 30)`);

    // Add radar grid and axes
    this.addRadarGrid(chartGroup, person.skills.length);

    // Add data polygon
    this.addDataPolygon(chartGroup, person);

    // Add labels
    this.addLabels(chartGroup, person.skills);

    // Add bottom decorative bar
    this.addBottomBar(svg);

    // Return SVG as string
    return body.html();
  }

  /**
   * Add SVG definitions for gradients and filters
   */
  addSVGDefinitions(svg, personColor) {
    const defs = svg.append('defs');

    // Dark cool gradient for frame (cyan to teal)
    const frameGradient = defs.append('linearGradient')
      .attr('id', 'frameGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '100%');
    frameGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#06b6d4');
    frameGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#0891b2');

    // Cool cyan gradient for name badge
    const badgeGradient = defs.append('linearGradient')
      .attr('id', 'badgeGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');
    badgeGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#0ea5e9');
    badgeGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#06b6d4');

    // Radial gradient for decorative circles
    const circleGradient = defs.append('radialGradient')
      .attr('id', 'circleGradient');
    circleGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#ffffff')
      .attr('stop-opacity', '0.3');
    circleGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#000000')
      .attr('stop-opacity', '0.1');

    // Radial gradient for data polygon
    const dataGradient = defs.append('radialGradient')
      .attr('id', 'dataGradient')
      .attr('cx', '50%')
      .attr('cy', '50%');
    dataGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', this.lightenColor(personColor, 40))
      .attr('stop-opacity', '0.6');
    dataGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', personColor)
      .attr('stop-opacity', '0.3');

    // Subtle drop shadow filter for modern UI
    const dropShadow = defs.append('filter')
      .attr('id', 'dropShadow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');
    dropShadow.append('feGaussianBlur')
      .attr('in', 'SourceAlpha')
      .attr('stdDeviation', '8');
    dropShadow.append('feOffset')
      .attr('dx', '0')
      .attr('dy', '4')
      .attr('result', 'offsetblur');
    dropShadow.append('feComponentTransfer')
      .append('feFuncA')
      .attr('type', 'linear')
      .attr('slope', '0.15');
    const dropShadowMerge = dropShadow.append('feMerge');
    dropShadowMerge.append('feMergeNode');
    dropShadowMerge.append('feMergeNode')
      .attr('in', 'SourceGraphic');

    // Glow filter for data points
    const glow = defs.append('filter')
      .attr('id', 'glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');
    glow.append('feGaussianBlur')
      .attr('stdDeviation', '2.5')
      .attr('result', 'coloredBlur');
    const glowMerge = glow.append('feMerge');
    glowMerge.append('feMergeNode')
      .attr('in', 'coloredBlur');
    glowMerge.append('feMergeNode')
      .attr('in', 'SourceGraphic');

    // Circular clip path for photo
    defs.append('clipPath')
      .attr('id', 'photoClip')
      .append('circle')
      .attr('cx', this.centerX)
      .attr('cy', this.photoY)
      .attr('r', this.photoRadius);
  }

  /**
   * Helper function to lighten a color
   */
  lightenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, (num >> 16) + amt);
    const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
    const B = Math.min(255, (num & 0x0000FF) + amt);
    return `#${(0x1000000 + (R * 0x10000) + (G * 0x100) + B).toString(16).slice(1)}`;
  }

  /**
   * Add Pokédex frame decorations
   */
  addPokedexFrame(svg) {
    // Outer border with modern gradient
    svg.append('rect')
      .attr('x', 10)
      .attr('y', 10)
      .attr('width', this.width - 20)
      .attr('height', this.height - 20)
      .attr('rx', 24)
      .attr('fill', 'url(#frameGradient)')
      .attr('stroke', 'none')
      .attr('filter', 'url(#dropShadow)');

    // Inner card with dark background
    svg.append('rect')
      .attr('x', 25)
      .attr('y', 25)
      .attr('width', this.width - 50)
      .attr('height', this.height - 50)
      .attr('rx', 20)
      .attr('fill', '#0f172a')
      .attr('stroke', 'none');

    // Top decorative circles with cool dark theme colors
    const circles = [
      { cx: 50, cy: 50, r: 15, fill: '#0ea5e9' },
      { cx: 85, cy: 50, r: 8, fill: '#06b6d4' },
      { cx: 110, cy: 50, r: 8, fill: '#14b8a6' },
      { cx: 135, cy: 50, r: 8, fill: '#22d3ee' }
    ];

    circles.forEach(c => {
      // Create radial gradient for each circle
      const circleId = `circle-${c.cx}-${c.cy}`;
      const gradient = svg.select('defs').append('radialGradient')
        .attr('id', circleId);
      gradient.append('stop')
        .attr('offset', '0%')
        .attr('stop-color', this.lightenColor(c.fill, 30));
      gradient.append('stop')
        .attr('offset', '100%')
        .attr('stop-color', c.fill);

      svg.append('circle')
        .attr('cx', c.cx)
        .attr('cy', c.cy)
        .attr('r', c.r)
        .attr('fill', `url(#${circleId})`)
        .attr('stroke', 'none')
        .attr('filter', 'url(#dropShadow)');
    });

    // Decorative line with cool cyan gradient
    const lineGradient = svg.select('defs').append('linearGradient')
      .attr('id', 'lineGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');
    lineGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#0ea5e9')
      .attr('stop-opacity', '0.3');
    lineGradient.append('stop')
      .attr('offset', '50%')
      .attr('stop-color', '#06b6d4')
      .attr('stop-opacity', '0.6');
    lineGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#14b8a6')
      .attr('stop-opacity', '0.3');

    svg.append('line')
      .attr('x1', 40)
      .attr('y1', 85)
      .attr('x2', this.width - 40)
      .attr('y2', 85)
      .attr('stroke', 'url(#lineGradient)')
      .attr('stroke-width', 3);
  }

  /**
   * Add header with name and photo placeholder
   */
  addHeader(svg, person) {
    // Name text without background
    svg.append('text')
      .attr('x', this.centerX)
      .attr('y', this.nameY)
      .attr('text-anchor', 'middle')
      .attr('font-family', "'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif")
      .attr('font-size', 24)
      .attr('fill', '#e2e8f0')
      .attr('font-weight', '600')
      .text(person.name);

    // Photo placeholder (circle with gradient)
    svg.append('circle')
      .attr('cx', this.centerX)
      .attr('cy', this.photoY)
      .attr('r', this.photoRadius)
      .attr('fill', '#1e293b')
      .attr('stroke', 'url(#frameGradient)')
      .attr('stroke-width', 4)
      .attr('filter', 'url(#dropShadow)');

    // Show photo if provided, otherwise show initials
    if (person.photo) {
      // Photo image clipped to circle
      svg.append('image')
        .attr('x', this.centerX - this.photoRadius)
        .attr('y', this.photoY - this.photoRadius)
        .attr('width', this.photoRadius * 2)
        .attr('height', this.photoRadius * 2)
        .attr('href', person.photo)
        .attr('clip-path', 'url(#photoClip)')
        .attr('preserveAspectRatio', 'xMidYMid slice');
    } else {
      // Initials inside photo placeholder if no photo provided
      const initials = person.name.split(' ').map(n => n[0]).join('').toUpperCase();
      svg.append('text')
        .attr('x', this.centerX)
        .attr('y', this.photoY + 8)
        .attr('text-anchor', 'middle')
        .attr('font-family', "'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif")
        .attr('font-size', 24)
        .attr('fill', '#94a3b8')
        .attr('font-weight', '500')
        .text(initials);
    }
  }

  /**
   * Add radar grid and axes
   */
  addRadarGrid(g, skillCount) {
    const levels = 5;

    // Background circles (lighter for dark theme)
    for (let i = 1; i <= levels; i++) {
      const r = (this.radius / levels) * i;
      g.append('circle')
        .attr('cx', this.centerX)
        .attr('cy', this.centerY)
        .attr('r', r)
        .attr('fill', 'none')
        .attr('stroke', '#334155')
        .attr('stroke-width', 1.5)
        .attr('opacity', 0.4);
    }

    // Axes (subtle cyan for dark theme)
    const angleStep = (2 * Math.PI) / skillCount;
    for (let i = 0; i < skillCount; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const x = this.centerX + this.radius * Math.cos(angle);
      const y = this.centerY + this.radius * Math.sin(angle);

      g.append('line')
        .attr('x1', this.centerX)
        .attr('y1', this.centerY)
        .attr('x2', x)
        .attr('y2', y)
        .attr('stroke', '#1e293b')
        .attr('stroke-width', 2);
    }
  }

  /**
   * Add data polygon
   */
  addDataPolygon(g, person) {
    const angleStep = (2 * Math.PI) / person.skills.length;
    const points = person.skills.map((skill, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const distance = this.radius * (skill.level / 100);
      const x = this.centerX + distance * Math.cos(angle);
      const y = this.centerY + distance * Math.sin(angle);
      return [x, y];
    });

    // Create polygon with gradient and shadow
    g.append('polygon')
      .attr('points', points.map(p => p.join(',')).join(' '))
      .attr('fill', 'url(#dataGradient)')
      .attr('stroke', person.color)
      .attr('stroke-width', 3)
      .attr('stroke-opacity', 0.8)
      .attr('filter', 'url(#dropShadow)');

    // Add points with glow effect
    points.forEach(([x, y]) => {
      g.append('circle')
        .attr('cx', x)
        .attr('cy', y)
        .attr('r', 6)
        .attr('fill', person.color)
        .attr('stroke', '#fff')
        .attr('stroke-width', 2.5)
        .attr('filter', 'url(#glow)');
    });
  }

  /**
   * Add labels for skills
   */
  addLabels(g, skills) {
    const angleStep = (2 * Math.PI) / skills.length;
    const labelDistance = this.radius + 30;

    skills.forEach((skill, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const baseX = this.centerX + labelDistance * Math.cos(angle);
      const baseY = this.centerY + labelDistance * Math.sin(angle);

      // Determine text anchor
      let textAnchor = 'middle';
      if (baseX < this.centerX - 10) {
        textAnchor = 'end';
      } else if (baseX > this.centerX + 10) {
        textAnchor = 'start';
      }

      // Skill name with modern typography (light text for dark theme)
      g.append('text')
        .attr('x', baseX)
        .attr('y', baseY - 2)
        .attr('text-anchor', textAnchor)
        .attr('font-family', "'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif")
        .attr('font-size', 14)
        .attr('fill', '#e2e8f0')
        .attr('font-weight', '500')
        .text(skill.name);

      // Skill level aligned below the skill name (cyan accent)
      g.append('text')
        .attr('x', baseX)
        .attr('y', baseY + 14)
        .attr('text-anchor', textAnchor)
        .attr('font-family', "'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif")
        .attr('font-size', 12)
        .attr('fill', '#22d3ee')
        .attr('font-weight', '400')
        .text(`${skill.level.toFixed(0)}%`);
    });
  }

  /**
   * Add bottom decorative bar
   */
  addBottomBar(svg) {
    // Cool gradient for bottom bar
    const bottomBarGradient = svg.select('defs').append('linearGradient')
      .attr('id', 'bottomBarGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');
    bottomBarGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#0ea5e9');
    bottomBarGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#14b8a6');

    // Bar with cool gradient
    svg.append('rect')
      .attr('x', 40)
      .attr('y', this.height - 45)
      .attr('width', this.width - 80)
      .attr('height', 12)
      .attr('rx', 6)
      .attr('fill', 'url(#bottomBarGradient)')
      .attr('opacity', '0.5');

    // Cool decorative circles
    const circles = [
      { cx: 60, fill: '#22d3ee' },
      { cx: 80, fill: '#06b6d4' },
      { cx: 100, fill: '#14b8a6' }
    ];

    circles.forEach((c, idx) => {
      // Create subtle radial gradient for each circle
      const circleId = `bottom-circle-${idx}`;
      const gradient = svg.select('defs').append('radialGradient')
        .attr('id', circleId);
      gradient.append('stop')
        .attr('offset', '0%')
        .attr('stop-color', this.lightenColor(c.fill, 20));
      gradient.append('stop')
        .attr('offset', '100%')
        .attr('stop-color', c.fill);

      svg.append('circle')
        .attr('cx', c.cx)
        .attr('cy', this.height - 39)
        .attr('r', 4)
        .attr('fill', `url(#${circleId})`);
    });
  }
}
