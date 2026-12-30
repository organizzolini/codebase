import { Field, Int, ObjectType } from "@nestjs/graphql";
import { GraphQLError } from "graphql";

import { NumberedPageInfo, PageInfo } from "./graphql-server.entities";

import type {
  ClassConstructor,
  Connection,
  Edge,
  NumberedPage,
} from "./graphql-server.types";

// 🌎 Public Functions

/** Makes the context a request's operations share, refusing too long a list of them. */
export function createContext(
  exchange: Readonly<Record<string, { body?: object | unknown[] }>>,
): object {
  // A list's operations all start together.
  const maximum = 10;
  // Of the request and the response, only the request has a list for a body.
  const isTooLong = Object.values(exchange).some(
    ({ body }) => Array.isArray(body) && body.length > maximum,
  );

  if (isTooLong) {
    throw new GraphQLError(
      `One request may list ${maximum} operations. Send the rest in another.`,
      { extensions: { code: "BAD_REQUEST", http: { status: 400 } } },
    );
  }

  return {};
}

/**
 * Mixin type factory producing a Relay Edge ObjectType for GraphQL schema generation,
 * named after the node's GraphQL type name.
 */
export function createEdgeType<T>(
  classReference: ClassConstructor<T>,
  name: string = classReference.name,
): ClassConstructor<Edge<T>> {
  const EdgeType = class implements Edge<T> {
    public cursor!: string;
    public node!: T;
  };

  const prototype: Edge<T> = new EdgeType();

  Field(() => String, { description: "A cursor for use in pagination." })(
    prototype,
    "cursor",
  );
  Field(() => classReference, {
    description: "The item at the end of the edge.",
  })(prototype, "node");
  ObjectType(`${name}Edge`)(EdgeType);

  return EdgeType;
}

/**
 * Mixin producing a numbered-page ObjectType, the page-number counterpart of
 * a Relay Connection, named after the node's GraphQL type.
 */
export function Numbered<T>(
  classReference: ClassConstructor<T>,
  name: string = classReference.name,
): ClassConstructor<NumberedPage<T>> {
  const PageType = class implements NumberedPage<T> {
    public nodes!: T[];
    public pageInfo!: NumberedPageInfo;
    public totalCount!: number;
  };

  const prototype: NumberedPage<T> = new PageType();

  Field(() => [classReference], { description: "The page's nodes." })(
    prototype,
    "nodes",
  );
  Field(() => NumberedPageInfo, {
    description: "Where this page sits among the pages.",
  })(prototype, "pageInfo");
  Field(() => Int, {
    description: "How many rows the whole list holds, across every page.",
  })(prototype, "totalCount");
  ObjectType(`${name}Page`)(PageType);

  return PageType;
}

/**
 * Mixin producing a Relay Connection ObjectType, named after the node's
 * GraphQL type, which defaults to its class name.
 */
export function Paginated<T>(
  classReference: ClassConstructor<T>,
  name: string = classReference.name,
): ClassConstructor<Connection<T>> {
  const EdgeType = createEdgeType(classReference, name);

  /**
   * Relay Connection GraphQL object type.
   */
  @ObjectType(`${name}Connection`)
  abstract class ConnectionType implements Connection<T> {
    @Field(() => [EdgeType], { description: "A list of edges." })
    public edges!: Edge<T>[];

    @Field(() => PageInfo, { description: "Information to aid in pagination." })
    public pageInfo!: PageInfo;

    @Field(() => Int, {
      description: "Identifies the total count of items in the connection.",
    })
    public totalCount!: number;
  }

  return ConnectionType;
}

// 🔏 Private Functions
