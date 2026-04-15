export function getTree(data, attrs) {

    function buildTree(data, attrs) {

        // ✅ 递归终止：最后一层 → 返回叶子节点
        if (attrs.length === 0) {
            return null;
        }

        const attr = attrs[0];

        // 🔥 按当前属性分组
        const groups = {};

        data.forEach(d => {
            const key = d[attr];
            if (!groups[key]) {
                groups[key] = [];
            }
            groups[key].push(d);
        });

        // 🔥 构建当前层
        const result = Object.entries(groups).map(([key, groupData]) => {

            const node = {
                name: `${attr}: ${key}`,   // ✅ 正确 label
                value: groupData.length    // ✅ 正确面积
            };

            // 🔥 递归子层
            const children = buildTree(groupData, attrs.slice(1));

            if (children) {
                node.children = children;
            }

            return node;
        });

        return result;
    }

    return buildTree(data, attrs);
}