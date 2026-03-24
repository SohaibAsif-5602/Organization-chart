import { useCallback, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { HiOutlinePlusSm } from "react-icons/hi";
import './Reactflow.css';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Panel,
  useNodesState,
  useEdgesState,
  addEdge,
  useReactFlow
} from '@xyflow/react';
import axios from 'axios';
import Node from './Node.jsx';
import '@xyflow/react/dist/style.css';
import dagre from 'dagre';
import Modal from "./Info.jsx";
import Scalechart from "./BPSscalechart.jsx";
import API_BASE_URL from '../services/api.js';
import { getCachedMembers, setCachedMembers } from '../services/memberCache.js';

export default function Reactflowchart({ filter }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [expandedNodes, setExpandedNodes] = useState({});
  const [data, setData] = useState(() => getCachedMembers());
  const { fitView, setCenter } = useReactFlow();
  const [clicktimeout, Setclicktimeout] = useState(null);
  const [ismodalvisible, Setismodalvisible] = useState(false);
  const [modaldataid, Setmodaldataid] = useState(null);
  const [childpos, Setchildpos] = useState({ x: 0, y: 0 });
  const [posid, Setposid] = useState(null);

  const normalizeBranch = useCallback((value) => String(value ?? '').trim().toLowerCase(), []);

  const normalizedFilter = useMemo(() => normalizeBranch(filter), [filter, normalizeBranch]);

  const doesMemberMatchFilter = useCallback((member) => {
    if (!normalizedFilter) return true;
    return normalizeBranch(member?.Branch) === normalizedFilter;
  }, [normalizeBranch, normalizedFilter]);

  const visibleNodeCount = useMemo(
    () => nodes.filter((node) => !node.hidden).length,
    [nodes]
  );

  const fetchMembers = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/`);
      setData(res.data);
      setCachedMembers(res.data);
    } catch (err) {
      const cachedMembers = getCachedMembers();
      if (cachedMembers.length > 0) {
        setData(cachedMembers);
        console.warn('Using cached member data because server is unavailable.', err);
      } else {
        console.error('Unable to load member data from server and no cache was found.', err);
      }
    }
  }, []);

  useEffect(() => {
    fetchMembers();

    const handleFocus = () => fetchMembers();
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [fetchMembers]);

  const nodecolor = useCallback((BPS) => {
    const colors = {
      21: "#FF66B2", 20: '#FF66FF', 19: '#3399FF', 18: '#C0C0C0', 17: '#FFFF44',
      16: '#B2FF44', 15: '#FFB244', 14: '#66B2FF', 13: '#FF6666', 12: '#66FF66',
      11: '#FFCC66', 10: '#FF99FF', 9: '#66FFCC', 8: '#FF9966', 7: '#99FF99',
      6: '#FF6666', 5: '#66CCFF', 4: '#FFCCCC', 3: '#CCFF66', 2: '#FFCC99',
      1: '#FF99CC'
    };
    return colors[BPS] || '#FF474C';
  }, []);

  const hasChildren = useCallback((nodeId) => {
    const member = data.find(m => m.id === nodeId);
    return member && member.childrenIds && member.childrenIds.length > 0;
  }, [data]);

  const initializeDagreLayout = useCallback(() => {
    const g = new dagre.graphlib.Graph();
    g.setGraph({ nodesep: 250, ranksep: 300 });
    g.setDefaultEdgeLabel(() => ({}));

    data.forEach(member => {
      g.setNode(member.id, { label: member.memberName });
      member.childrenIds.forEach(childId => {
        g.setEdge(member.id, childId);
      });
    });

    dagre.layout(g);
    return g;
  }, [data]);

  const findavgchildpos = useCallback((nodeid) => {
    const member = data.find(m => m.id === nodeid);
    if (member && member.childrenIds.length > 0) {
      const childNodes = member.childrenIds.map(childId => nodes.find(node => node.id === childId)).filter(node => node);
      if (childNodes.length > 0) {
        const totalX = childNodes.reduce((sum, node) => sum + node.position.x, 0);
        const avgX = totalX / childNodes.length;
        const avgY = childNodes[0].position.y;
        return { x: avgX, y: avgY };
      }
    }
    return { x: 0, y: 0 };
  }, [data, nodes]);

  useEffect(() => {
    const id = posid;
    const avg = findavgchildpos(id);
    Setchildpos(avg);
  }, [findavgchildpos, posid]);

  useEffect(() => {
    if (childpos.x !== 0 && childpos.y !== 0) {
      setCenter(childpos.x + 180, childpos.y - 90, {
        duration: 800,
        zoom: 0.55,
      });
    } else {
      fitView({
        duration: 800,
        padding: 0.8,
        maxZoom: 0.8,
        minZoom: 0.5,
      });
    }
  }, [childpos, fitView, setCenter]);

  const onDoubleclick = (nodeid) => {
    Setismodalvisible(true);
    Setmodaldataid(nodeid);
    if (clicktimeout) {
      clearTimeout(clicktimeout);
      Setclicktimeout(null);
    }
  };

  const onmodalclick = () => {
    Setismodalvisible(false);
    Setmodaldataid(null);
  };

  const onclick = (nodeid) => {
    if (clicktimeout) {
      clearTimeout(clicktimeout);
      Setclicktimeout(null);
    } else {
      const timeout = setTimeout(() => {
        toggleNodeExpansion(nodeid);
        Setclicktimeout(null);
      }, 250);
      Setclicktimeout(timeout);
    }
  };

  const resolveImageUrl = useCallback((imageLink) => {
    if (!imageLink) return '';
    if (imageLink.startsWith('http://') || imageLink.startsWith('https://')) {
      return imageLink;
    }
    if (imageLink.startsWith('/')) {
      return `${API_BASE_URL}${imageLink}`;
    }
    return imageLink;
  }, []);

  const sharedImageLink = useMemo(() => {
    const rootMemberWithImage = data.find((member) => member.parentId === null && member.imageLink);
    return rootMemberWithImage?.imageLink || '';
  }, [data]);

  const sharedImageUrl = useMemo(() => resolveImageUrl(sharedImageLink), [resolveImageUrl, sharedImageLink]);

  const getMemberImage = useCallback((member) => {
    if (sharedImageUrl) {
      return sharedImageUrl;
    }

    return resolveImageUrl(member?.imageLink);
  }, [resolveImageUrl, sharedImageUrl]);


  const collapseDescendants = (memberId) => {
    const member = data.find(m => m.id === memberId);
    if (member) {
      member.childrenIds.forEach(childId => {
        setExpandedNodes(prevExpandedNodes => ({
          ...prevExpandedNodes,
          [childId]: false,
        }));
        collapseDescendants(childId);
      });
    }
  };

  const toggleNodeExpansion = (nodeId) => {
    setExpandedNodes(prevExpandedNodes => {
      const isExpanded = !prevExpandedNodes[nodeId];
      if (!isExpanded) {
        collapseDescendants(nodeId);
      }
      return {
        ...prevExpandedNodes,
        [nodeId]: isExpanded,
      };
    });
  };

  const focusNode = useCallback((nodeId, zoom = 0.8) => {
    const targetNode = nodes.find((node) => node.id === nodeId && !node.hidden);

    if (!targetNode) {
      fitView({
        duration: 700,
        padding: 0.8,
        maxZoom: 0.9,
        minZoom: 0.4,
      });
      return;
    }

    setCenter(targetNode.position.x + 100, targetNode.position.y + 55, {
      duration: 700,
      zoom,
    });
  }, [fitView, nodes, setCenter]);

  const expandAllNodes = useCallback(() => {
    const nextExpandedState = {};

    data.forEach((member) => {
      if (member.childrenIds?.length) {
        nextExpandedState[member.id] = true;
      }
    });

    setExpandedNodes(nextExpandedState);
  }, [data]);

  const collapseAllNodes = useCallback(() => {
    setExpandedNodes({});
    fitView({
      duration: 700,
      padding: 0.8,
      maxZoom: 0.9,
      minZoom: 0.4,
    });
  }, [fitView]);

  const resetChartView = useCallback(() => {
    fitView({
      duration: 700,
      padding: 0.8,
      maxZoom: 0.9,
      minZoom: 0.4,
    });
  }, [fitView]);

  const filteredRootNodeId = useMemo(() => {
    const findRootForFilter = (memberId) => {
      const member = data.find(m => m.id === memberId);
      if (!member) return null;

      if (doesMemberMatchFilter(member)) {
        const parent = data.find(m => m.id === member.parentId);
        if (!parent || !doesMemberMatchFilter(parent)) {
          return member.id;
        }
      }

      if (member.childrenIds) {
        for (const childId of member.childrenIds) {
          const result = findRootForFilter(childId);
          if (result) {
            return result;
          }
        }
      }

      return null;
    };

    if (normalizedFilter) {
      for (const member of data) {
        const rootCandidate = findRootForFilter(member.id);
        if (rootCandidate) {
          return rootCandidate;
        }
      }
    }

    const rootCandidates = data.filter(member => member.parentId === null);
    if (rootCandidates.length > 0) {
      return rootCandidates[0].id;
    }

    return data.length > 0 ? data[0].id : null;
  }, [data, doesMemberMatchFilter, normalizedFilter]);

  const focusRootNode = useCallback(() => {
    if (filteredRootNodeId) {
      focusNode(filteredRootNodeId, 0.85);
    }
  }, [filteredRootNodeId, focusNode]);

  const isNodeVisible = useCallback((memberId) => {
    const checkVisibility = (id) => {
      const member = data.find(m => m.id === id);
      if (!member) return false;

      if (!doesMemberMatchFilter(member)) {
        return false;
      }

      if (normalizedFilter) {
        return true;
      }

      if (id === filteredRootNodeId || member.parentId === null) return true;
      return expandedNodes[member.parentId] && checkVisibility(member.parentId);
    };

    return checkVisibility(memberId);
  }, [data, doesMemberMatchFilter, expandedNodes, filteredRootNodeId, normalizedFilter]);

  const generateNodesAndEdges = useCallback((g) => {
    const generatedNodes = [];
    const generatedEdges = [];
    const childrenByParent = {};

    data.forEach(member => {
      const node = g.node(member.id);
      const isVisible = isNodeVisible(member.id);

      if (isVisible) {
        if (member.parentId && !childrenByParent[member.parentId]) {
          childrenByParent[member.parentId] = [];
        }

        generatedNodes.push({
          id: member.id,
          position: { x: node.x, y: node.y },
          data: {
            label: (
              <div>
                <div style={{ padding: '3.5px' }}>
                  <Node
                    BPS={member.BPS}
                    Designation={member.designation}
                    Branch={member.Branch}
                    image={getMemberImage(member)}
                  />
                </div>
                <div style={{
                  fontSize: "1.5em",
                  fontWeight: "bold",
                  backgroundColor: nodecolor(member.BPS),
                  padding: '0px',
                  borderColor: 'black',
                  borderBottomLeftRadius: expandedNodes[member.id] ? '12px' : '0px',
                  borderBottomRightRadius: expandedNodes[member.id] ? '12px' : '0px',
                }}>
                  <div>{member.memberName}</div>
                </div>
                {hasChildren(member.id) && !expandedNodes[member.id] && (
                  <div style={{
                    backgroundColor: nodecolor(member.BPS),
                    borderBottomLeftRadius: '12px',
                    borderBottomRightRadius: '12px',
                    height: '8px'
                  }}>
                    <HiOutlinePlusSm style={{ fontSize: '2em', backgroundColor: 'white', borderRadius: '15px' }} />
                  </div>
                )}
              </div>
            ),
          },
          style: {
            padding: '0px',
            borderRadius: '12px',
            width: '200px',
            height: 'auto',
          },
          hidden: !isVisible,
        });

        const shouldShowChildren = normalizedFilter ? true : expandedNodes[member.id];

        if (shouldShowChildren) {
          member.childrenIds.forEach(childId => {
            if (isNodeVisible(childId)) {
              if (!childrenByParent[member.id]) {
                childrenByParent[member.id] = [];
              }
              childrenByParent[member.id].push(childId);

              generatedEdges.push({
                id: `e${member.id}-${childId}`,
                source: member.id,
                target: childId,
                type: 'default',
                animated: true,
                style: {
                  stroke: '#309e0c',
                  strokeWidth: 5,
                  strokeDasharray: '5,5',
                },
              });
            }
          });
        }
      }
    });

    // Apply sorting logic and gap adjustments for better visualization
    Object.keys(childrenByParent).forEach(parentId => {
      const childrenIds = childrenByParent[parentId];
      const childrenNodes = childrenIds.map(childId => {
        const node = g.node(childId);
        return { ...node, id: childId };
      });

      childrenNodes.sort((a, b) => a.x - b.x);

      for (let i = 1; i < childrenNodes.length; i++) {
        const previousNode = childrenNodes[i - 1];
        const currentNode = childrenNodes[i];
        const gap = currentNode.x - previousNode.x;

        if (gap > 250) {
          currentNode.x = previousNode.x + 250;

          const nodeIndex = generatedNodes.findIndex(node => node.id === currentNode.id);
          if (nodeIndex !== -1) {
            generatedNodes[nodeIndex].position.x = currentNode.x;
          }
        }
      }
    });

    setNodes(generatedNodes);
    setEdges(generatedEdges);
  }, [data, expandedNodes, getMemberImage, hasChildren, isNodeVisible, nodecolor, normalizedFilter, setEdges, setNodes]);

  useEffect(() => {
    if (data.length > 0) {
      const g = initializeDagreLayout();
      generateNodesAndEdges(g);
    }
  }, [data, generateNodesAndEdges, initializeDagreLayout]);

  const onConnect = useCallback(
    (params) => setEdges(eds => addEdge(params, eds)),
    [setEdges]
  );

  return (
    <div className="chart-wrapper">
      <ReactFlow
        className='hide-connectors'
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
        minZoom={0.3}
        maxZoom={1.2}
        onNodeClick={(event, node) => {
          Setposid(node.id);
          onclick(node.id);
        }}
        onNodeDoubleClick={(event, node) => {
          onDoubleclick(node.id);
        }}
      >
        <Controls />
        <MiniMap style={{ backgroundColor: '#309e0c' }} />
        <Panel position="top-left">
          <div className="chart-controls-panel">
            <div className="chart-controls-panel__header">
              <div>
                <strong>Chart Controls</strong>
                <p>{filter ? `Filtered by ${filter}` : 'Showing all branches'}</p>
              </div>
              <span className="chart-controls-panel__badge">{visibleNodeCount} visible</span>
            </div>

            <div className="chart-controls-panel__actions">
              <button type="button" className="chart-controls-panel__btn" onClick={expandAllNodes}>
                Expand All
              </button>
              <button type="button" className="chart-controls-panel__btn" onClick={collapseAllNodes}>
                Collapse All
              </button>
              <button type="button" className="chart-controls-panel__btn" onClick={focusRootNode}>
                Focus Root
              </button>
              <button type="button" className="chart-controls-panel__btn chart-controls-panel__btn--primary" onClick={resetChartView}>
                Reset View
              </button>
            </div>

            <p className="chart-controls-panel__hint">
              Single-click a card to expand or collapse it. Double-click to view member details.
            </p>
          </div>
        </Panel>
        <Panel position="top-right">
          <Scalechart />
        </Panel>
      </ReactFlow>
      {ismodalvisible && modaldataid && (
        <div
          className="member-modal-overlay"
          onClick={onmodalclick}
        >
          <div className="member-modal">
            {(() => {
              const selectedMember = data.find((member) => member.id === modaldataid);
              if (!selectedMember) return null;

              return (
            <Modal
              image={getMemberImage(selectedMember)}
                  BPS={selectedMember.BPS}
                  Designation={selectedMember.designation}
                  Branch={selectedMember.Branch}
                  Email={selectedMember.email}
                  ContactNumber={selectedMember.contactNumber}
            />
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}

Reactflowchart.propTypes = {
  filter: PropTypes.string.isRequired,
};



