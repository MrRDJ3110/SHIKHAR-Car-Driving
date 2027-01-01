import test from 'node:test'
import assert from 'node:assert/strict'
import {profiles,pixelBudget,effectPlan} from '../src/fidelity.js'
import {resolutionPlan} from '../src/driving-resolution.js'
import {outputExtent} from '../src/reconstruct.js'
import {reflectionBudget} from '../src/basin.js'

test('Handheld driving applies tighter pixel, shadow, probe, mirror and air budgets without changing desktop',()=>{
  const desktopPlan=resolutionPlan(profiles[0],390,844,3,60,false)
  const mobilePlan=resolutionPlan(profiles[0],390,844,3,60,true)
  assert(mobilePlan.floor<=desktopPlan.floor)
  assert(mobilePlan.initial<=desktopPlan.initial)
  assert(mobilePlan.initial<1)

  const deskBudget=pixelBudget(0,.7,false,true,false)
  const mobBudget=pixelBudget(0,.7,false,true,true)
  assert(mobBudget.mirrorScale<=deskBudget.mirrorScale)
  assert(mobBudget.mirrorScale<=.26)

  const mobFX=effectPlan(profiles[0],.7,true,0,true)
  assert(mobFX.detail<.57,'mobile live driving should skip SSAO/shafts tier')
  assert(mobFX.atlas<=1024,'mobile shadow atlas should be capped at 1024')
  assert(mobFX.paint<=128,'mobile cube probe should be capped at 128')

  const deskFX=effectPlan(profiles[0],.7,true,0,false)
  assert(deskFX.detail>=.57)
})

test('Handheld skips TAA upscaling above mainTarget and uses smaller lake reflections',()=>{
  assert.deepEqual(outputExtent(280,600,390,844,3,true,true),[280,600])
  const deskLake=reflectionBudget(0,profiles[0],false,false)
  const mobLake=reflectionBudget(0,profiles[0],false,true)
  assert(mobLake.width<deskLake.width)
  assert(mobLake.threshold>deskLake.threshold)
  assert.equal(mobLake.width,256)
})

test('Handheld export/photo path still uses full effect budgets',()=>{
  const photoFX=effectPlan(profiles[3],1,true,2073600,true)
  assert.equal(photoFX.atlas,profiles[3].shadow)
  assert.equal(photoFX.paint,profiles[3].probe)
  assert.equal(photoFX.detail,profiles[3].air)
})
