import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Reads the project's id and its Status options. */
export const PROJECT_STATUS_QUERY = `query($owner: String!, $number: Int!) {
  organization(login: $owner) {
    projectV2(number: $number) {
      id
      field(name: "Status") {
        ... on ProjectV2SingleSelectField { id options { id name } }
      }
    }
  }
}`;

/** Finds the pull request's card, or adds it. */
export const ADD_CARD_MUTATION = `mutation($project: ID!, $content: ID!) {
  addProjectV2ItemById(input: {projectId: $project, contentId: $content}) {
    item { id }
  }
}`;

/** Sets the card's Status. */
export const SET_CARD_STATUS_MUTATION = `mutation($project: ID!, $item: ID!, $field: ID!, $option: String!) {
  updateProjectV2ItemFieldValue(input: {projectId: $project, itemId: $item, fieldId: $field, value: {singleSelectOptionId: $option}}) {
    projectV2Item { id }
  }
}`;

export const projectStatusSchema = z.object({
  data: z.object({
    organization: z.object({
      projectV2: z.object({
        field: z.object({
          id: z.string(),
          options: z.array(z.object({ id: z.string(), name: z.string() })),
        }),
        id: z.string(),
      }),
    }),
  }),
});

export const addedCardSchema = z.object({
  data: z.object({
    addProjectV2ItemById: z.object({ item: z.object({ id: z.string() }) }),
  }),
});
