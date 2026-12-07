import { Field, Int, ObjectType } from "@nestjs/graphql";

import { PageInfo } from "./graphql-server.entities";

import type {
  ClassConstructor,
  Connection,
  Edge,
} from "./graphql-server.types";

// 🌎 Public Functions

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
