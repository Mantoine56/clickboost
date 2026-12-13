import { test } from "node:test";
import assert from "node:assert/strict";
import { briefs, classifyRequest, roleHint, cutoffHint, buildPlan, roles } from "../src/lib/brief-model.ts";

test("the on-device classifier matches requests while leaving missing decisions open",()=>{
  for (const brief of briefs) {
    assert.equal(classifyRequest(brief.example)?.brief.id,brief.id);
    assert.ok(classifyRequest(brief.example).evidence.length);
  }
  assert.equal(roleHint(briefs[0].example),roles[0]);
  assert.equal(roleHint(briefs[2].example),undefined);
  assert.equal(cutoffHint(briefs[0].example,briefs[0]),undefined);
  assert.equal(cutoffHint(briefs[2].example,briefs[2]),briefs[2].rules[1]);
});

test("new wording, unsupported requests and contradictory instructions",()=>{
  for(const [sample,topic] of [
    ["Can I switch the branch for my collection?","pickup"],
    ["Move my reservation at the salon","appointment"],
    ["Give a friend my concert pass","ticket"],
    ["Je voudrais déplacer mon rendez-vous","appointment"],
    ["Build an online calculator for paint",""],["",""],
  ])assert.equal(classifyRequest(sample)?.brief.id??"",topic,sample);
  assert.equal(roleHint("Staff and customers can both act"),undefined);
  assert.equal(roleHint("Customers cannot change a booking"),undefined);
  assert.equal(cutoffHint("Choose 24 hours before or 2 hours before",briefs[0]),undefined);
});

test("each human correction updates the task and test",()=>{
  for (const brief of briefs) {
    const [first,second]=brief.rules.map(rule=>buildPlan(brief,roles[0],rule));
    assert.notEqual(first[0],second[0]);
    assert.notEqual(first[3],second[3]);
    assert.notEqual(first[1],buildPlan(brief,roles[1],brief.rules[0])[1]);
  }
});
