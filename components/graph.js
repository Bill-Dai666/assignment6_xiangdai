'use client';

import {useEffect, useRef} from 'react'; 
import * as d3 from 'd3';
import { getNodes } from '../utils/getNodes';
import { getLinks } from '../utils/getLinks';   
import {drag} from '../utils/drag';

export function Graph(props) {
    const { margin, svg_width, svg_height, data } = props;

    const nodes = getNodes({rawData: data});
    const links = getLinks({rawData: data});

    const width = svg_width - margin.left - margin.right;
    const height = svg_height - margin.top - margin.bottom;

    const lineWidth = d3.scaleLinear()
        .range([2, 6])
        .domain([d3.min(links, d => d.value), d3.max(links, d => d.value)]);

    const radius = d3.scaleLinear()
        .range([10, 50])
        .domain([d3.min(nodes, d => d.value), d3.max(nodes, d => d.value)]);

    const color = d3.scaleOrdinal()
        .range(d3.schemeCategory10)
        .domain(nodes.map(d => d.name));

    const d3Selection = useRef();

    useEffect(() => {

        const g = d3.select(d3Selection.current);

        // ⭐ 只删除graph，不删除legend
        g.selectAll(".graph-layer").remove();

        // ===== TOOLTIP（白色气泡版）=====
        const tooltip = d3.select("body")
            .append("div")
            .style("position", "absolute")
            .style("background", "white")
            .style("color", "black")
            .style("border", "1px solid #ccc")
            .style("padding", "4px 8px")
            .style("border-radius", "6px")
            .style("font-size", "12px")
            .style("pointer-events", "none")
            .style("opacity", 0);

        // ===== GRAPH LAYER（关键）=====
        const graphLayer = g.append("g").attr("class", "graph-layer");

        // ===== SIMULATION =====
        const simulation = d3.forceSimulation(nodes)
            .force("link", d3.forceLink(links)
                .id(d => d.name)
                .distance(d => 180 / d.value)
            )
            .force("charge", d3.forceManyBody().strength(-600))
            .force("center", d3.forceCenter(width / 2, height / 2))
            .force("collision", d3.forceCollide()
                .radius(d => radius(d.value) + 25)
            )
            .force("y", d3.forceY(height / 2).strength(0.05));

        // ===== LINKS =====
        const link = graphLayer.append("g")
            .selectAll("line")
            .data(links)
            .join("line")
            .attr("stroke", "#999")
            .attr("stroke-opacity", 0.6)
            .attr("stroke-width", d => lineWidth(d.value));

        // ===== NODES =====
        const node = graphLayer.append("g")
            .selectAll("g")
            .data(nodes)
            .join("g")
            .call(drag(simulation));

        const point = node.append("circle")
            .attr("r", d => radius(d.value))
            .attr("fill", d => color(d.name))

            // ⭐ tooltip
            .on("mouseenter", (event, d) => {
                tooltip.style("opacity", 1)
                       .html(d.name);
            })
            .on("mousemove", (event) => {
                tooltip.style("left", (event.pageX + 10) + "px")
                       .style("top", (event.pageY + 10) + "px");
            })
            .on("mouseleave", () => {
                tooltip.style("opacity", 0);
            });

        // ===== TICK =====
        simulation.on("tick", () => {
            link
                .attr("x1", d => d.source.x)
                .attr("y1", d => d.source.y)
                .attr("x2", d => d.target.x)
                .attr("y2", d => d.target.y);

            node.attr("transform", d => `translate(${d.x}, ${d.y})`);
        });

        // ===== LEGEND（不会再被删）=====
        g.selectAll(".legend").remove();

        const legend = g.append("g")
            .attr("class", "legend")
            .attr("transform", "translate(20,20)");

        const legendData = nodes.map(d => ({
            name: d.name,
            color: color(d.name)
        }));

        legend.selectAll("rect")
            .data(legendData)
            .join("rect")
            .attr("x", 0)
            .attr("y", (d, i) => i * 25)
            .attr("width", 15)
            .attr("height", 15)
            .attr("fill", d => d.color);

        legend.selectAll("text")
            .data(legendData)
            .join("text")
            .attr("x", 20)
            .attr("y", (d, i) => i * 25 + 12)
            .text(d => d.name)
            .style("font-size", "12px")
            .attr("alignment-baseline", "middle");

        return () => {
            tooltip.remove();
        };

    }, [data, width, height]);

    return (
        <svg 
            viewBox={`0 0 ${svg_width} ${svg_height}`}
            style={{ width: "100%", height: "100%" }}
        > 
            <g ref={d3Selection} transform={`translate(${margin.left}, ${margin.top})`} />
        </svg>
    );
}
