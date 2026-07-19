import { GraphQLScalarType, Kind, type ValueNode } from "graphql";

import { authResolvers } from "../auth/gql";
import { commentResolvers } from "../comment/gql";
import { notificationResolvers } from "../notification/gql";
import { postResolvers } from "../post/gql";
import { storyResolvers } from "../story/gql";
import { userResolvers } from "../user/gql";
import { mergeResolverMaps } from "./graphql.utils";

const parseJsonLiteral = (ast: ValueNode): unknown => {
    switch (ast.kind) {
        case Kind.STRING:
        case Kind.BOOLEAN:
            return ast.value;
        case Kind.INT:
            return Number.parseInt(ast.value, 10);
        case Kind.FLOAT:
            return Number.parseFloat(ast.value);
        case Kind.NULL:
            return null;
        case Kind.LIST:
            return ast.values.map(parseJsonLiteral);
        case Kind.OBJECT:
            return ast.fields.reduce<Record<string, unknown>>((value, field) => {
                value[field.name.value] = parseJsonLiteral(field.value);
                return value;
            }, {});
        default:
            return null;
    }
};

const jsonScalar = new GraphQLScalarType({
    name: "JSON",
    serialize: (value) => value,
    parseValue: (value) => value,
    parseLiteral: parseJsonLiteral,
});

const rootResolvers = {
    JSON: jsonScalar,
    Query: {
        health: () => "GraphQL API is running",
    },
    Mutation: {},
};

export const graphqlResolvers = mergeResolverMaps([
    rootResolvers,
    authResolvers,
    userResolvers,
    postResolvers,
    commentResolvers,
    storyResolvers,
    notificationResolvers,
]);
