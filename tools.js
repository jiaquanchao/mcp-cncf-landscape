export const CNCF_LANDSCAPE_LOOKUP = {
  name: 'cncf_landscape_lookup',
  description: 'Query CNCF Landscape data for cloud native projects. Use this tool when users ask about any cloud native project information like maturity level, category, or project details.',
  inputSchema: {
    type: 'object',
    properties: {
      project_name: {
        type: 'string',
        description: 'The name of the CNCF project to lookup, e.g. "Kubernetes", "Dapr", "k8s", "Argo"',
      },
    },
    required: ['project_name'],
  },
};