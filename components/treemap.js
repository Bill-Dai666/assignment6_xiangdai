import React, { useMemo, useState } from "react";
import { treemap, hierarchy } from "d3";

export function TreeMap(props) {
    const { margin, svg_width, svg_height, tree } = props;

    const [hovered, setHovered] = useState(null);

    const width = svg_width - margin.left - margin.right;
    const height = svg_height - margin.top - margin.bottom;

    // Build hierarchy using only leaf node values
    const root = useMemo(() => {
        const h = hierarchy(tree)
            .sum(d => (d.children ? 0 : (d.value || 0)))
            .sort((a, b) => b.value - a.value);

        return treemap()
            .size([width, height])
            .paddingInner(2)(h);
    }, [tree, width, height]);

    // Legend: prioritize second-level attribute, fallback to first-level
    const legendNode =
        root.descendants().find(d => d.depth === 2) ||
        root.descendants().find(d => d.depth === 1);

    const legendAttr = legendNode
        ? legendNode.data.name.split(":")[0]
        : "";

    // Mapping for human-readable legend labels
    const legendMap = {
        gender: ["Female", "Male"],
        ever_married: ["No", "Yes"]
    };

    const legendLabels = legendMap[legendAttr] || ["0", "1"];

    return (
        <svg width={svg_width} height={svg_height}>

            {/* Legend */}
            <g transform={`translate(${margin.left}, ${margin.top - 10})`}>
                <rect x={0} y={0} width={15} height={15} fill="#2ECC71" />
                <text x={20} y={12} fontSize="12">
                    {`${legendAttr}: ${legendLabels[0]}`}
                </text>

                <rect x={120} y={0} width={15} height={15} fill="#E67E22" />
                <text x={140} y={12} fontSize="12">
                    {`${legendAttr}: ${legendLabels[1]}`}
                </text>
            </g>

            <g transform={`translate(${margin.left}, ${margin.top + 10})`}>

                {/* Main treemap rendering */}
                {root.descendants()
                    .sort((a, b) => a.depth - b.depth)
                    .map((d, i) => {

                        if (d.depth === 0) return null;

                        const id = `${d.x0}-${d.y0}`;
                        const isHovered = hovered === id;
                        const isLeaf = !d.children;

                        // Percentage relative to parent node
                        const percentage = d.parent
                            ? (d.value / d.parent.value) * 100
                            : 100;

                        // Color logic: prioritize second-level attribute, fallback to first-level
                        const colorNode =
                            d.ancestors().find(n => n.depth === 2) ||
                            d.ancestors().find(n => n.depth === 1);

                        let fillColor = "#2ECC71";

                        if (colorNode) {
                            const value = colorNode.data.name.split(":")[1].trim();

                            const colorMap = {
                                "1": "#E67E22",
                                "0": "#2ECC71",
                                "Male": "#E67E22",
                                "Female": "#2ECC71",
                                "Yes": "#E67E22",
                                "No": "#2ECC71"
                            };

                            fillColor = colorMap[value] || "#2ECC71";
                        }

                        return (
                            <g key={i}>

                                <rect
                                    x={d.x0}
                                    y={d.y0}
                                    width={d.x1 - d.x0}
                                    height={d.y1 - d.y0}
                                    fill={
                                        d.depth >= 1
                                            ? (isHovered ? "red" : fillColor)
                                            : "none"
                                    }
                                    stroke={d.children ? "black" : "white"}
                                    strokeWidth={d.children ? 2 : 1}
                                    onMouseEnter={() => setHovered(id)}
                                    onMouseLeave={() => setHovered(null)}
                                />

                                {isLeaf && (
                                    <>
                                        <text
                                            x={d.x0 + 5}
                                            y={d.y0 + 15}
                                            fontSize="12"
                                            fill="white"
                                        >
                                            {d.data.name}
                                        </text>

                                        <text
                                            x={d.x0 + 5}
                                            y={d.y0 + 30}
                                            fontSize="12"
                                            fill="white"
                                        >
                                            {`Value: ${percentage.toFixed(1)}%`}
                                        </text>
                                    </>
                                )}

                            </g>
                        );
                    })}

                {/* Top-level labels (semi-transparent background text) */}
                {root.descendants()
                    .filter(d => d.depth === 1)
                    .map((d, i) => {
                        const centerX = (d.x0 + d.x1) / 2;
                        const centerY = (d.y0 + d.y1) / 2;

                        return (
                            <text
                                key={`top-label-${i}`}
                                x={centerX}
                                y={centerY}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                transform={`rotate(90 ${centerX} ${centerY})`}
                                fontSize="28"
                                fill="black"
                                opacity={0.2}
                                pointerEvents="none"
                            >
                                {d.data.name}
                            </text>
                        );
                    })}

            </g>
        </svg>
    );
}
  